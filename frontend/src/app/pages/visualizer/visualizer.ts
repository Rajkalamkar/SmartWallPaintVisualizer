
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
  color: string;
  opacity: number;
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

  activeColor = '#8bc6a0';
  activeOpacity = 65;

  isSelectingWall = true;
  paintApplied = false;
  showOriginal = false;
  isSaving = false;

  private roomImage: HTMLImageElement | null = null;
  private objectUrl: string | null = null;

  constructor(
    private designService: DesignService,
    private http: HttpClient
  ) {}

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
      'http://localhost:5000/api/analytics/upload-event',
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
  onCanvasClick(event: MouseEvent): void {

    if (!this.roomImage || !this.isSelectingWall || this.showOriginal) {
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

  // Undo selected point
  undoPoint(): void {

    if (this.activePoints.length > 0 && this.isSelectingWall) {
      this.activePoints.pop();
      this.drawCanvas();
    }
  }

  // Finish wall selection
  finishWall(): void {

    if (this.activePoints.length < 3) {
      this.errorMessage = 'Select at least 3 points around this wall.';
      return;
    }

    this.walls.push({
      points: [...this.activePoints],
      color: this.activeColor,
      opacity: this.activeOpacity
    });

    this.activePoints = [];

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
            color: wall.color,
            opacity: wall.opacity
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
    });

    return exportCanvas;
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

    if (wall.points.length < 3) return;

    const canvas = ctx.canvas;

    const xs = wall.points.map(point => point.x);
    const ys = wall.points.map(point => point.y);

    const left = Math.max(0, Math.floor(Math.min(...xs)));
    const top = Math.max(0, Math.floor(Math.min(...ys)));

    const right = Math.min(canvas.width, Math.ceil(Math.max(...xs)));
    const bottom = Math.min(canvas.height, Math.ceil(Math.max(...ys)));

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

        if (!this.isInsidePolygon(imageX, imageY, wall.points)) {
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
    });

    if (this.activePoints.length > 0 && this.isSelectingWall) {
      this.drawPolygonGuides(
        ctx,
        this.activePoints,
        '#ff5722'
      );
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
