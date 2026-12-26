
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ColourService, Colour } from '../../colour';
import { AdminService } from '../../admin.service';

@Component({
  selector: 'app-admin',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {

  activeTab = 'overview';

  colours: Colour[] = [];
  users: any[] = [];
  recentDesigns: any[] = [];
  savedDesigns: any[] = [];
  patterns: any[] = [];

  statistics = {
    totalUsers: 0,
    totalAdmins: 0,
    totalDesigns: 0
  };

  formData = {
    name: '',
    hexCode: '#FFFFFF',
    shade: 'Light',
    description: ''
  };

  patternData = {
    name: '',
    description: '',
    category: 'Other',
    textureImage: '',
    width: 100,
    height: 100,
    scale: 1
  };

  settings: any = {
    appName: 'Smart Wall Paint Visualizer',
    maxImageSizeMB: 5,
    maintenanceMode: false,
    registrationEnabled: true,
    previewDisclaimer: 'Actual paint results may vary depending on lighting, screen calibration and wall texture.'
  };

  editingId: string | null = null;
  editingPatternId: string | null = null;

  loading = false;
  saving = false;
  settingsSaving = false;

  message = '';
  errorMessage = '';

  activityLoading = false;
  designsLoading = false;
  settingsLoading = false;
  patternsLoading = false;

  constructor(
    private colourService: ColourService,
    private adminService: AdminService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadColours();
    this.loadUserActivity();
    this.loadSettings();
  }

  selectTab(tab: string): void {
    this.activeTab = tab;
    this.message = '';
    this.errorMessage = '';

    if (tab === 'designs') this.loadSavedDesigns();
    if (tab === 'patterns') this.loadPatterns();
  }

  // COLOUR MANAGEMENT

  loadColours(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.colourService.getColours().subscribe({
      next: (response) => {
        this.colours = response.colours || [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error.error?.message || 'Unable to load colours.';
        this.cdr.markForCheck();
      }
    });
  }

  saveColour(): void {
    this.message = '';
    this.errorMessage = '';

    if (
      !this.formData.name.trim() ||
      !this.formData.shade.trim() ||
      !/^#[0-9A-Fa-f]{6}$/.test(this.formData.hexCode)
    ) {
      this.errorMessage = 'Please enter valid colour details and a 6-digit Hex Code.';
      return;
    }

    this.saving = true;

    const data = {
      name: this.formData.name.trim(),
      hexCode: this.formData.hexCode.toUpperCase(),
      shade: this.formData.shade.trim(),
      description: this.formData.description.trim()
    };

    const request = this.editingId
      ? this.colourService.updateColour(this.editingId, data)
      : this.colourService.addColour(data);

    request.subscribe({
      next: (response) => {
        this.saving = false;
        this.message = response.message || 'Colour saved successfully.';
        this.resetForm();
        this.loadColours();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.saving = false;
        this.errorMessage = error.error?.message || 'Unable to save colour.';
        this.cdr.markForCheck();
      }
    });
  }

  editColour(colour: Colour): void {
    this.editingId = colour._id;
    this.formData = {
      name: colour.name,
      hexCode: colour.hexCode,
      shade: colour.shade,
      description: colour.description || ''
    };
    this.message = '';
    this.errorMessage = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteColour(colour: Colour): void {
    if (!window.confirm(`Are you sure you want to delete ${colour.name}?`)) return;

    this.colourService.deleteColour(colour._id).subscribe({
      next: (response) => {
        this.message = response.message || 'Colour deleted successfully.';
        this.loadColours();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to delete colour.';
        this.cdr.markForCheck();
      }
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.formData = {
      name: '',
      hexCode: '#FFFFFF',
      shade: 'Light',
      description: ''
    };
  }

  // USER ACTIVITY

  loadUserActivity(): void {
    this.activityLoading = true;

    this.adminService.getUserActivity().subscribe({
      next: (response) => {
        this.statistics = response.statistics || this.statistics;
        this.users = response.recentUsers || [];
        this.recentDesigns = response.recentDesigns || [];
        this.activityLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.activityLoading = false;
        this.errorMessage = error.error?.message || 'Unable to load user activity.';
        this.cdr.markForCheck();
      }
    });
  }

  // ALL SAVED DESIGNS

  loadSavedDesigns(): void {
    this.designsLoading = true;

    this.adminService.getAllSavedDesigns().subscribe({
      next: (response) => {
        this.savedDesigns = response.designs || [];
        this.designsLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.designsLoading = false;
        this.errorMessage = error.error?.message || 'Unable to load saved designs.';
        this.cdr.markForCheck();
      }
    });
  }

  deleteSavedDesign(design: any): void {
    if (!window.confirm(`Delete saved design "${design.name}"?`)) return;

    this.adminService.deleteSavedDesign(design._id).subscribe({
      next: (response) => {
        this.message = response.message || 'Saved design deleted.';
        this.loadSavedDesigns();
        this.loadUserActivity();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to delete saved design.';
        this.cdr.markForCheck();
      }
    });
  }

  // PATTERN MANAGEMENT

  loadPatterns(): void {
    this.patternsLoading = true;

    this.adminService.getPatterns().subscribe({
      next: (response) => {
        this.patterns = response.patterns || [];
        this.patternsLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.patternsLoading = false;
        this.errorMessage = error.error?.message || 'Unable to load patterns.';
        this.cdr.markForCheck();
      }
    });
  }

  savePattern(): void {
    this.message = '';
    this.errorMessage = '';

    if (!this.patternData.name.trim()) {
      this.errorMessage = 'Pattern name is required.';
      return;
    }

    const data = {
      ...this.patternData,
      name: this.patternData.name.trim(),
      description: this.patternData.description.trim(),
      textureImage: this.patternData.textureImage.trim()
    };

    this.saving = true;

    const request = this.editingPatternId
      ? this.adminService.updatePattern(this.editingPatternId, data)
      : this.adminService.addPattern(data);

    request.subscribe({
      next: (response) => {
        this.saving = false;
        this.message = response.message || 'Pattern saved successfully.';
        this.resetPatternForm();
        this.loadPatterns();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.saving = false;
        this.errorMessage = error.error?.message || 'Unable to save pattern.';
        this.cdr.markForCheck();
      }
    });
  }

  editPattern(pattern: any): void {
    this.editingPatternId = pattern._id;
    this.patternData = {
      name: pattern.name || '',
      description: pattern.description || '',
      category: pattern.category || 'Other',
      textureImage: pattern.textureImage || '',
      width: pattern.width ?? 100,
      height: pattern.height ?? 100,
      scale: pattern.scale ?? 1
    };

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deletePattern(pattern: any): void {
    if (!window.confirm(`Delete pattern "${pattern.name}"?`)) return;

    this.adminService.deletePattern(pattern._id).subscribe({
      next: (response) => {
        this.message = response.message || 'Pattern deleted successfully.';
        this.loadPatterns();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to delete pattern.';
        this.cdr.markForCheck();
      }
    });
  }

  resetPatternForm(): void {
    this.editingPatternId = null;
    this.patternData = {
      name: '',
      description: '',
      category: 'Other',
      textureImage: '',
      width: 100,
      height: 100,
      scale: 1
    };
  }

  // SYSTEM CONFIGURATION

  loadSettings(): void {
    this.settingsLoading = true;

    this.adminService.getSettings().subscribe({
      next: (response) => {
        this.settings = response.config || response.settings || this.settings;
        this.settingsLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.settingsLoading = false;
        this.errorMessage = error.error?.message || 'Unable to load system settings.';
        this.cdr.markForCheck();
      }
    });
  }

  saveSettings(): void {
    this.message = '';
    this.errorMessage = '';

    if (!this.settings.appName?.trim()) {
      this.errorMessage = 'Application name is required.';
      return;
    }

    if (
      Number(this.settings.maxImageSizeMB) < 1 ||
      Number(this.settings.maxImageSizeMB) > 20
    ) {
      this.errorMessage = 'Image size must be between 1 and 20 MB.';
      return;
    }

    this.settingsSaving = true;

    this.adminService.updateSettings(this.settings).subscribe({
      next: (response) => {
        this.settingsSaving = false;
        this.message = response.message || 'System settings updated successfully.';
        this.loadSettings();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.settingsSaving = false;
        this.errorMessage = error.error?.message || 'Unable to update settings.';
        this.cdr.markForCheck();
      }
    });
  }

}
