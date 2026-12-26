import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { DesignService } from '../../design.service';

@Component({
  selector: 'app-saved-designs',
  imports: [RouterLink],
  templateUrl: './saved-designs.html',
  styleUrl: './saved-designs.css'
})
export class SavedDesigns implements OnInit {

  designs: any[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(
    private designService: DesignService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDesigns();
  }

  loadDesigns(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.designService.getSavedDesigns().subscribe({

      next: (response) => {
        console.log('Saved Designs Response:', response);

        this.designs = response.designs || [];
        this.isLoading = false;

        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Load Designs Error:', error);

        this.errorMessage =
          error?.error?.message || 'Unable to load saved designs.';

        this.isLoading = false;

        this.cdr.markForCheck();
      }

    });
  }

  deleteDesign(id: string): void {

    const confirmed = window.confirm(
      'Are you sure you want to delete this design?'
    );

    if (!confirmed) return;

    this.designService.deleteDesign(id).subscribe({

      next: () => {
        this.designs = this.designs.filter(
          (design) => design._id !== id
        );

        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Delete Design Error:', error);

        this.errorMessage =
          error?.error?.message || 'Unable to delete this design.';

        this.cdr.markForCheck();
      }

    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleString();
  }
}