
import {
  Component,
  ElementRef,
  OnDestroy,
  ViewChild
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { DesignService } from '../../design.service';

interface WallDesign {
  points: { x: number; y: number }[];
  selectionMode?: 'polygon' | 'brush';
  brushPoints?: { x: number; y: number }[];
  brushSize?: number;
  color: string;
  opacity: number;
  patternId?: string;
  patternName?: string;
  textureImage?: string;
  patternWidth?: number;
  patternHeight?: number;
  patternScale?: number;
}

interface WallPattern {
  _id: string;
  name: string;
  description?: string;
  category?: string;
  textureImage: string;
  width: number;
  height: number;
  scale: number;
}

@Component({
  selector: 'app-visualizer',
  imports: [RouterLink],
  templateUrl: './visualizer.html',
  styleUrl: './visualizer.css'
})
export class Visualizer implements OnDestroy {

  @ViewChild('previewCanvas')
  canvasRef!: ElementRef<HTMLCanvasElement>;

  previewUrl: string | null = null;
  selectedFile: File | null = null;
  errorMessage = '';

  walls: WallDesign[] = [];
  activePoints: { x: number; y: number }[] = [];
  selectionMode: 'polygon' | 'brush' = 'polygon';
  brushSize = 24;
  activeBrushPoints: { x: number; y: number }[] = [];
  isDrawingBrush = false;

  activeColor = '#8bc6a0';
  activeOpacity = 65;

  patterns: WallPattern[] = [];
  activePatternId = '';
  patternsLoading = false;
  private patternImages: Record<string, HTMLImageElement> = {};

  isSelectingWall = true;
  paintApplied = false;
  showOriginal = false;
  isSaving = false;

  private roomImage: HTMLImageElement | null = null;
  private objectUrl: string | null = null;

  constructor(
    private designService: DesignService,
    private http: HttpClient
  ) {
    this.loadPatterns();
  }

  // Load active patterns from Admin Pattern Library
  loadPatterns(): void {
    this.patternsLoading = true;

    this.http.get<{ count: number; patterns: WallPattern[] }>(
      'https://smart-wall-backend.vercel.app/api/patterns'
    ).subscribe({
      next: (response) => {
        this.patterns = response.patterns || [];

        this.patterns.forEach((pattern) => {
          if (pattern.textureImage) {
            this.loadPatternImage(pattern);
          }
        });

        this.patternsLoading = false;
      },
      error: (error) => {
        console.error('Unable to load patterns:', error);
        this.patternsLoading = false;
      }
    });
  }

  // Load texture image for canvas painting
  private loadPatternImage(pattern: WallPattern): void {
    const image = new Image();
    image.crossOrigin = 'anonymous';

    image.onload = () => {
      this.patternImages[pattern._id] = image;
      this.drawCanvas();
    };

    image.onerror = () => {
      console.error('Unable to load pattern texture:', pattern.name);
    };

    image.src = pattern.textureImage;
  }

  // Select pattern for the next wall
  selectActivePattern(event: Event): void {
    this.activePatternId =
      (event.target as HTMLSelectElement).value;
  }

  // Get selected pattern
  private getPattern(id: string): WallPattern | undefined {
    return this.patterns.find(pattern => pattern._id === id);
  }

  // Apply or remove pattern on an existing wall
  changeWallPattern(index: number, event: Event): void {
    const wall = this.walls[index];
    if (!wall) return;

    const patternId = (event.target as HTMLSelectElement).value;
    const pattern = this.getPattern(patternId);

    wall.patternId = pattern?._id || '';
    wall.patternName = pattern?.name || '';
    wall.textureImage = pattern?.textureImage || '';
    wall.patternWidth = pattern?.width || 100;
    wall.patternHeight = pattern?.height || 100;
    wall.patternScale = pattern?.scale || 1;

    this.refreshDesign();
  }

  // Select and load room photo
  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.errorMessage = '';

    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.errorMessage = 'Please select a JPG, PNG or WEBP image.';
      input.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      this.errorMessage = 'Image size must be less than 10 MB.';
      input.value = '';
      return;
    }

    this.removeImage();

    this.selectedFile = file;
    this.objectUrl = URL.createObjectURL(file);
    this.previewUrl = this.objectUrl;

    const image = new Image();

    image.onload = () => {

      this.roomImage = image;

      const canvas = this.canvasRef.nativeElement;

      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;

      this.drawCanvas();

      // Record room photo activity
      this.recordRoomPhotoActivity(file);
    };

    image.onerror = () => {
      this.errorMessage = 'Unable to load this image.';
      this.removeImage();
      input.value = '';
    };

    image.src = this.objectUrl;
  }

  // Record successfully loaded photo in MongoDB
  private recordRoomPhotoActivity(file: File): void {

    const token = localStorage.getItem('token');

    if (!token) {
      console.error('Photo tracking skipped: Login token not found.');
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.post(
      'https://smart-wall-backend.vercel.app/api/analytics/upload-event',
      {
        mimeType: file.type,
        sizeBytes: file.size
      },
      { headers }
    ).subscribe({
      next: () => {
        console.log('Room photo activity recorded successfully.');
      },
      error: (error) => {
        console.error('Photo tracking failed:', error);
      }
    });
  }

  // Select polygon points
  changeSelectionMode(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectionMode = value === 'brush' ? 'brush' : 'polygon';
    this.activePoints = [];
    this.activeBrushPoints = [];
    this.isDrawingBrush = false;
    this.drawCanvas();
  }

  changeBrushSize(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.brushSize = Math.max(1, Math.min(500, value));
    this.drawCanvas();
  }
  onCanvasClick(event: MouseEvent): void {

    if (!this.roomImage || !this.isSelectingWall || this.showOriginal || this.selectionMode === 'brush') {
      return;
    }

    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();

    const x =
      (event.clientX - rect.left) * (canvas.width / rect.width);

    const y =
      (event.clientY - rect.top) * (canvas.height / rect.height);

    this.activePoints.push({ x, y });

    this.errorMessage = '';

    this.drawCanvas();
  }

  // Brush coordinate conversion
  private getCanvasPoint(event: PointerEvent): { x: number; y: number } | null {
    if (!this.canvasRef) return null;
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  onBrushPointerDown(event: PointerEvent): void {
    if (this.selectionMode !== 'brush' || !this.isSelectingWall || this.showOriginal) return;
    event.preventDefault();
    const point = this.getCanvasPoint(event);
    if (!point) return;
    this.isDrawingBrush = true;
    this.activeBrushPoints.push(point);
    this.errorMessage = '';
    this.drawCanvas();
  }

  onBrushPointerMove(event: PointerEvent): void {
    if (!this.isDrawingBrush || this.selectionMode !== 'brush') return;
    event.preventDefault();
    const point = this.getCanvasPoint(event);
    if (!point) return;
    const previous = this.activeBrushPoints[this.activeBrushPoints.length - 1];
    if (!previous || Math.hypot(point.x - previous.x, point.y - previous.y) >= 2) {
      this.activeBrushPoints.push(point);
      this.drawCanvas();
    }
  }

  onBrushPointerUp(): void {
    this.isDrawingBrush = false;
  }

  // Undo selected point or brush stroke
  undoPoint(): void {
    if (!this.isSelectingWall) return;
    if (this.selectionMode === 'brush') {
      this.activeBrushPoints = [];
      this.isDrawingBrush = false;
    } else if (this.activePoints.length > 0) {
      this.activePoints.pop();
    }
    this.drawCanvas();
  }

  // Finish wall selection
  finishWall(): void {
    const isBrush = this.selectionMode === 'brush';
    if (isBrush ? this.activeBrushPoints.length === 0 : this.activePoints.length < 3) {
      this.errorMessage = isBrush
        ? 'Brush over the wall area before finishing.'
        : 'Select at least 3 points around this wall.';
      return;
    }

    const selectedPattern = this.getPattern(this.activePatternId);
    this.walls.push({
      points: isBrush ? [] : [...this.activePoints],
      selectionMode: this.selectionMode,
      brushPoints: isBrush ? [...this.activeBrushPoints] : [],
      brushSize: this.brushSize,
      color: this.activeColor,
      opacity: this.activeOpacity,
      patternId: selectedPattern?._id || '',
      patternName: selectedPattern?.name || '',
      textureImage: selectedPattern?.textureImage || '',
      patternWidth: selectedPattern?.width || 100,
      patternHeight: selectedPattern?.height || 100,
      patternScale: selectedPattern?.scale || 1
    });

    this.activePoints = [];
    this.activeBrushPoints = [];
    this.isDrawingBrush = false;
    this.isSelectingWall = false;
    this.paintApplied = true;
    this.showOriginal = false;
    this.errorMessage = '';
    this.drawCanvas();
  }

  // Add another wall
  addAnotherWall(): void {

    if (!this.roomImage) return;

    this.activePoints = [];
    this.activeBrushPoints = [];
    this.isDrawingBrush = false;

    this.isSelectingWall = true;
    this.paintApplied = false;
    this.showOriginal = false;
    this.errorMessage = '';

    this.drawCanvas();
  }

  // Change active colour
  changeActiveColor(event: Event): void {
    this.activeColor = (event.target as HTMLInputElement).value;
  }

  // Change active opacity
  changeActiveOpacity(event: Event): void {
    this.activeOpacity = Number(
      (event.target as HTMLInputElement).value
    );
  }

  // Change existing wall colour
  changeWallColor(index: number, event: Event): void {

    if (!this.walls[index]) return;

    this.walls[index].color =
      (event.target as HTMLInputElement).value;

    this.refreshDesign();
  }

  // Change existing wall opacity
  changeWallOpacity(index: number, event: Event): void {

    if (!this.walls[index]) return;

    this.walls[index].opacity =
      Number((event.target as HTMLInputElement).value);

    this.refreshDesign();
  }

  // Remove selected wall
  removeWall(index: number): void {

    this.walls.splice(index, 1);

    this.refreshDesign();
  }

  // Apply paint
  applyPaint(): void {

    if (this.walls.length === 0) {
      this.errorMessage = 'Please select at least one wall first.';
      return;
    }

    this.paintApplied = true;
    this.showOriginal = false;
    this.isSelectingWall = false;
    this.errorMessage = '';

    this.drawCanvas();
  }

  // Before and after comparison
  toggleComparison(): void {

    if (!this.paintApplied || this.walls.length === 0) {
      return;
    }

    this.showOriginal = !this.showOriginal;

    this.drawCanvas();
  }

  // Reset painting
  resetPaint(): void {

    this.walls = [];
    this.activePoints = [];
    this.activeBrushPoints = [];
    this.isDrawingBrush = false;

    this.isSelectingWall = true;
    this.paintApplied = false;
    this.showOriginal = false;
    this.errorMessage = '';

    this.drawCanvas();
  }

  // Download painted image
  downloadImage(): void {

    if (!this.roomImage || this.walls.length === 0) {
      return;
    }

    const exportCanvas = this.createPaintedCanvas();

    if (!exportCanvas) {
      this.errorMessage = 'Unable to create the downloaded image.';
      return;
    }

    const link = document.createElement('a');

    link.download = 'smart-wall-paint-design.png';
    link.href = exportCanvas.toDataURL('image/png');

    link.click();
  }

  // Save design to MongoDB
  async saveDesign(): Promise<void> {

    if (!this.roomImage || !this.selectedFile || this.walls.length === 0) {
      this.errorMessage =
        'Please select and paint at least one wall first.';
      return;
    }

    if (this.isSaving) return;

    const designName = window.prompt(
      'Enter a name for your design:'
    );

    if (designName === null) return;

    if (!designName.trim()) {
      this.errorMessage = 'Please enter a design name.';
      return;
    }

    const MAX_SIZE = 5 * 1024 * 1024;

    if (this.selectedFile.size > MAX_SIZE) {
      this.errorMessage =
        'Original image is larger than 5 MB. Please upload a smaller image to save.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    try {

      const exportCanvas = this.createPaintedCanvas();

      if (!exportCanvas) {
        throw new Error('Unable to create painted image.');
      }

      const paintedBlob = await new Promise<Blob>((resolve, reject) => {

        exportCanvas.toBlob(
          (blob) => {

            if (blob) {
              resolve(blob);
            } else {
              reject(
                new Error('Unable to prepare painted image.')
              );
            }

          },
          'image/png'
        );

      });

      if (paintedBlob.size > MAX_SIZE) {
        throw new Error(
          'Painted image is larger than 5 MB. Please use a smaller room photo.'
        );
      }

      const originalImage =
        await this.readAsDataUrl(this.selectedFile);

      const paintedImage =
        await this.readAsDataUrl(paintedBlob);

      await firstValueFrom(
        this.designService.saveDesign({
          name: designName.trim(),
          originalImage,
          paintedImage,
          walls: this.walls.map((wall) => ({
            points: wall.points.map((point) => ({
              x: point.x,
              y: point.y
            })),
            selectionMode: wall.selectionMode || 'polygon',
            brushPoints: (wall.brushPoints || []).map(point => ({ x: point.x, y: point.y })),
            brushSize: wall.brushSize || 24,
            color: wall.color,
            opacity: wall.opacity,
            patternId: wall.patternId || '',
            patternName: wall.patternName || '',
            textureImage: wall.textureImage || '',
            patternWidth: wall.patternWidth || 100,
            patternHeight: wall.patternHeight || 100,
            patternScale: wall.patternScale || 1
          }))
        })
      );

      this.errorMessage = '';

      window.alert('Design saved successfully!');

    } catch (error: any) {

      console.error('Save Design Error:', error);

      this.errorMessage =
        error?.error?.message ||
        error?.message ||
        'Unable to save design. Please try again.';

    } finally {

      this.isSaving = false;

    }
  }

  // Convert image to Data URL
  private readAsDataUrl(blob: Blob): Promise<string> {

    return new Promise((resolve, reject) => {

      const reader = new FileReader();

      reader.onload = () => {

        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Unable to read image.'));
        }

      };

      reader.onerror = () => {
        reject(new Error('Image reading failed.'));
      };

      reader.readAsDataURL(blob);

    });
  }

  // Create painted canvas
  private createPaintedCanvas(): HTMLCanvasElement | null {

    if (!this.roomImage) return null;

    const exportCanvas = document.createElement('canvas');

    exportCanvas.width = this.roomImage.naturalWidth;
    exportCanvas.height = this.roomImage.naturalHeight;

    const ctx = exportCanvas.getContext('2d');

    if (!ctx) return null;

    ctx.drawImage(this.roomImage, 0, 0);

    this.walls.forEach((wall) => {
      this.applyWallColour(ctx, wall);
      this.applyWallPattern(ctx, wall);
    });

    return exportCanvas;
  }

  // Apply selected texture inside polygon or brush selection
  private applyWallPattern(
    ctx: CanvasRenderingContext2D,
    wall: WallDesign
  ): void {
    if (!wall.patternId) return;

    const isBrush = wall.selectionMode === 'brush';
    const points = isBrush ? (wall.brushPoints || []) : wall.points;

    if (points.length < (isBrush ? 1 : 3)) return;

    const image = this.patternImages[wall.patternId];
    if (!image || !image.complete || !image.naturalWidth) return;

    const canvasWidth = ctx.canvas.width;
    const canvasHeight = ctx.canvas.height;

    const tileWidth = Math.max(1, Math.round(wall.patternWidth || 100));
    const tileHeight = Math.max(1, Math.round(wall.patternHeight || 100));
    const scale = Math.max(0.1, Math.min(10, wall.patternScale || 1));
    const radius = Math.max(1, (wall.brushSize || 24) / 2);

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = canvasWidth;
    maskCanvas.height = canvasHeight;

    const maskCtx = maskCanvas.getContext('2d');
    if (!maskCtx) return;

    maskCtx.fillStyle = '#ffffff';
    maskCtx.strokeStyle = '#ffffff';
    maskCtx.lineCap = 'round';
    maskCtx.lineJoin = 'round';

    maskCtx.beginPath();

    if (isBrush) {
      if (points.length === 1) {
        maskCtx.arc(points[0].x, points[0].y, radius, 0, Math.PI * 2);
        maskCtx.fill();
      } else {
        maskCtx.moveTo(points[0].x, points[0].y);
        points.slice(1).forEach(point => {
          maskCtx.lineTo(point.x, point.y);
        });
        maskCtx.lineWidth = radius * 2;
        maskCtx.stroke();
      }
    } else {
      points.forEach((point, index) => {
        if (index === 0) maskCtx.moveTo(point.x, point.y);
        else maskCtx.lineTo(point.x, point.y);
      });
      maskCtx.closePath();
      maskCtx.fill();
    }

    const patternCanvas = document.createElement('canvas');
    patternCanvas.width = canvasWidth;
    patternCanvas.height = canvasHeight;

    const patternCtx = patternCanvas.getContext('2d');
    if (!patternCtx) return;

    const tileCanvas = document.createElement('canvas');
    tileCanvas.width = tileWidth;
    tileCanvas.height = tileHeight;

    const tileCtx = tileCanvas.getContext('2d');
    if (!tileCtx) return;

    tileCtx.drawImage(image, 0, 0, tileWidth, tileHeight);

    const pattern = patternCtx.createPattern(tileCanvas, 'repeat');
    if (!pattern) return;

    if (typeof DOMMatrix !== 'undefined') {
      pattern.setTransform(new DOMMatrix().scale(scale));
    }

    patternCtx.fillStyle = pattern;
    patternCtx.fillRect(0, 0, canvasWidth, canvasHeight);

    patternCtx.globalCompositeOperation = 'destination-in';
    patternCtx.drawImage(maskCanvas, 0, 0);

    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0, wall.opacity / 100));
    ctx.drawImage(patternCanvas, 0, 0);
    ctx.restore();
  }

  // Refresh design
  private refreshDesign(): void {

    this.paintApplied = this.walls.length > 0;
    this.showOriginal = false;

    this.drawCanvas();
  }

  // Apply colour inside polygon
  private applyWallColour(
    ctx: CanvasRenderingContext2D,
    wall: WallDesign
  ): void {

    const isBrush = wall.selectionMode === 'brush';
    const points = isBrush ? (wall.brushPoints || []) : wall.points;
    if (points.length < (isBrush ? 1 : 3)) return;

    const canvas = ctx.canvas;

    const radius = isBrush ? Math.max(1, (wall.brushSize || 24) / 2) : 0;
    const xs = points.map(point => point.x);
    const ys = points.map(point => point.y);

    const left = Math.max(0, Math.floor(Math.min(...xs) - radius));
    const top = Math.max(0, Math.floor(Math.min(...ys) - radius));
    const right = Math.min(canvas.width, Math.ceil(Math.max(...xs) + radius));
    const bottom = Math.min(canvas.height, Math.ceil(Math.max(...ys) + radius));

    const width = right - left;
    const height = bottom - top;

    if (width <= 0 || height <= 0) return;

    const imageData = ctx.getImageData(
      left,
      top,
      width,
      height
    );

    const pixels = imageData.data;

    const hex = wall.color.replace('#', '');

    if (!/^[0-9a-fA-F]{6}$/.test(hex)) return;

    const targetR = parseInt(hex.substring(0, 2), 16);
    const targetG = parseInt(hex.substring(2, 4), 16);
    const targetB = parseInt(hex.substring(4, 6), 16);

    const opacity = Math.min(
      1,
      Math.max(0, wall.opacity / 100)
    );

    for (let y = 0; y < height; y++) {

      for (let x = 0; x < width; x++) {

        const imageX = left + x + 0.5;
        const imageY = top + y + 0.5;

        const selected = isBrush
          ? this.isInsideBrushStroke(imageX, imageY, points, radius)
          : this.isInsidePolygon(imageX, imageY, points);
        if (!selected) {
          continue;
        }

        const index = (y * width + x) * 4;

        const originalR = pixels[index];
        const originalG = pixels[index + 1];
        const originalB = pixels[index + 2];

        const brightness =
          (
            0.299 * originalR +
            0.587 * originalG +
            0.114 * originalB
          ) / 255;

        const lightFactor = 0.38 + (brightness * 0.62);

        const paintedR = Math.min(255, targetR * lightFactor);
        const paintedG = Math.min(255, targetG * lightFactor);
        const paintedB = Math.min(255, targetB * lightFactor);

        pixels[index] =
          originalR * (1 - opacity) + paintedR * opacity;

        pixels[index + 1] =
          originalG * (1 - opacity) + paintedG * opacity;

        pixels[index + 2] =
          originalB * (1 - opacity) + paintedB * opacity;

      }
    }

    ctx.putImageData(imageData, left, top);
  }

  private isInsideBrushStroke(
    x: number,
    y: number,
    points: { x: number; y: number }[],
    radius: number
  ): boolean {
    if (points.length === 1) {
      return Math.hypot(x - points[0].x, y - points[0].y) <= radius;
    }
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const lengthSquared = dx * dx + dy * dy;
      const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1,
        ((x - a.x) * dx + (y - a.y) * dy) / lengthSquared
      ));
      const nearestX = a.x + t * dx;
      const nearestY = a.y + t * dy;
      if (Math.hypot(x - nearestX, y - nearestY) <= radius) return true;
    }
    return false;
  }

  // Check whether a point is inside polygon
  private isInsidePolygon(
    x: number,
    y: number,
    points: { x: number; y: number }[]
  ): boolean {

    let inside = false;

    for (
      let i = 0, j = points.length - 1;
      i < points.length;
      j = i++
    ) {

      const xi = points[i].x;
      const yi = points[i].y;

      const xj = points[j].x;
      const yj = points[j].y;

      const intersects =
        ((yi > y) !== (yj > y)) &&
        (
          x <
          ((xj - xi) * (y - yi)) / (yj - yi) + xi
        );

      if (intersects) {
        inside = !inside;
      }

    }

    return inside;
  }

  // Draw canvas
  private drawCanvas(): void {

    if (!this.roomImage || !this.canvasRef) return;

    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    ctx.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    ctx.drawImage(this.roomImage, 0, 0);

    if (this.showOriginal) return;

    this.walls.forEach((wall) => {
      this.applyWallColour(ctx, wall);
      this.applyWallPattern(ctx, wall);
    });

    if (this.isSelectingWall && this.selectionMode === 'polygon' && this.activePoints.length > 0) {
      this.drawPolygonGuides(ctx, this.activePoints, '#ff5722');
    }

    if (this.isSelectingWall && this.selectionMode === 'brush' && this.activeBrushPoints.length > 0) {
      ctx.save();
      ctx.beginPath();

      const first = this.activeBrushPoints[0];
      ctx.moveTo(first.x, first.y);

      this.activeBrushPoints.slice(1).forEach(point => {
        ctx.lineTo(point.x, point.y);
      });

      ctx.lineWidth = this.brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255, 87, 34, 0.45)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(first.x, first.y, this.brushSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 87, 34, 0.45)';
      ctx.fill();

      ctx.restore();
    }
  }

  // Draw polygon selection guides
  private drawPolygonGuides(
    ctx: CanvasRenderingContext2D,
    points: { x: number; y: number }[],
    color: string
  ): void {

    if (points.length === 0) return;

    const canvas = ctx.canvas;

    ctx.save();

    ctx.beginPath();

    points.forEach((point, index) => {

      if (index === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }

    });

    if (points.length >= 3) {
      ctx.closePath();
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, canvas.width * 0.002);

    ctx.setLineDash([8, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    points.forEach((point) => {

      ctx.beginPath();

      ctx.arc(
        point.x,
        point.y,
        Math.max(5, canvas.width * 0.005),
        0,
        Math.PI * 2
      );

      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.lineWidth = Math.max(2, canvas.width * 0.002);
      ctx.strokeStyle = color;

      ctx.stroke();

    });

    ctx.restore();
  }

  // Remove selected room photo
  removeImage(): void {

    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
    }

    this.objectUrl = null;
    this.previewUrl = null;
    this.selectedFile = null;
    this.roomImage = null;

    this.walls = [];
    this.activePoints = [];
    this.activeBrushPoints = [];
    this.isDrawingBrush = false;

    this.isSelectingWall = true;
    this.paintApplied = false;
    this.showOriginal = false;
    this.errorMessage = '';

    if (this.canvasRef) {

      const canvas = this.canvasRef.nativeElement;
      const ctx = canvas.getContext('2d');

      ctx?.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );

    }
  }

  // Release image memory
  ngOnDestroy(): void {

    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
    }

  }
}





