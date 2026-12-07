import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpClient } from '@angular/common/http';
import { RecommendationDto } from '../../../shared/models/recommendation-dto';

interface WizardStep {
  title: string;
  description: string;
  key: string;
}

@Component({
  selector: 'ai-wizard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatButtonModule, MatCardModule,
    MatFormFieldModule, MatRadioModule, MatSelectModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './wizard.component.html',
  styleUrls: ['./wizard.component.scss'],
})
export class WizardComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);

  currentStep = signal(0);
  loading = signal(false);
  results = signal<RecommendationDto[]>([]);
  error = signal('');

  wizardForm: FormGroup = this.fb.group({
    whatToDo: ['', Validators.required],
    cloudOrLocal: ['cloud', Validators.required],
    freeOnly: [false],
    hardware: ['', Validators.required],
    contextWindow: ['', Validators.required],
    toolCalling: ['', Validators.required],
    reasoning: ['', Validators.required],
    privacy: ['', Validators.required],
  });

  steps: WizardStep[] = [
    { title: 'What do you want to do?', description: 'Choose your primary goal', key: 'whatToDo' },
    { title: 'Cloud or local?', description: 'Where should the AI run?', key: 'cloudOrLocal' },
    { title: 'Free only?', description: 'Restrict to free-tier models', key: 'freeOnly' },
    { title: 'Hardware', description: 'Select your hardware tier', key: 'hardware' },
    { title: 'Context', description: 'Minimum context window', key: 'contextWindow' },
    { title: 'Tool calling', description: 'Do you need tool-calling support?', key: 'toolCalling' },
    { title: 'Reasoning', description: 'Do you need reasoning capabilities?', key: 'reasoning' },
    { title: 'Privacy', description: 'Your privacy preference', key: 'privacy' },
  ];

  get currentStepIndex() { return this.currentStep(); }
  get isLastStep() { return this.currentStep() === this.steps.length - 1; }
  get totalSteps() { return this.steps.length; }

  whatToDoOptions = ['Coding', 'Reasoning', 'Vision', 'Writing', 'Analysis', 'Other'];
  cloudOptions = ['Cloud', 'Local', 'Either'];
  hardwareOptions = ['Any', 'Consumer GPU', 'Pro GPU (24GB+)', 'Data Center'];
  contextOptions = ['4K tokens', '8K tokens', '32K tokens', '128K tokens', '1M+ tokens'];
  toolCallingOptions = ['Required', 'Nice to have', 'Not needed'];
  reasoningOptions = ['Required', 'Nice to have', 'Not needed'];
  privacyOptions = ['Strict (local only)', 'Standard', 'Flexible (cloud OK)'];

  nextStep(): void {
    const currentKey = this.steps[this.currentStep()].key;
    const control = this.wizardForm.get(currentKey);
    if (control && !control.valid) {
      control.markAsTouched();
      return;
    }
    if (this.currentStep() < this.steps.length - 1) {
      this.currentStep.update(v => v + 1);
    } else {
      this.submit();
    }
  }

  previousStep(): void {
    if (this.currentStep() > 0) {
      this.currentStep.update(v => v - 1);
    }
  }

  isStepValid(stepIndex: number): boolean {
    const key = this.steps[stepIndex].key;
    const control = this.wizardForm.get(key);
    return control ? control.valid : true;
  }

  submit(): void {
    this.loading.set(true);
    this.error.set('');

    const formValue = this.wizardForm.value;
    const request = {
      freeOnly: formValue.freeOnly ?? false,
      useCloud: formValue.cloudOrLocal !== 'local',
      modality: formValue.whatToDo,
      hardwareThreshold: formValue.hardware === 'Consumer GPU' ? 8 : formValue.hardware === 'Pro GPU (24GB+)' ? 24 : formValue.hardware === 'Data Center' ? 80 : undefined,
      contextWindowMin: this.parseContextWindow(formValue.contextWindow),
      pageSize: 10,
    };

    this.http.post<{ success: boolean; data: RecommendationDto[] }>('/api/recommendations', request).subscribe({
      next: (res) => {
        this.results.set(res.data ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to get recommendations. Please try again.');
        this.loading.set(false);
        this.snackBar.open('Recommendation request failed', 'OK', { duration: 3000 });
      },
    });
  }

  private parseContextWindow(value: string): number | undefined {
    const match = value.match(/(\d+)/);
    if (!match) return undefined;
    const tokens = parseInt(match[1], 10);
    if (value.includes('M')) return tokens * 1_000_000;
    if (value.includes('K')) return tokens * 1_000;
    return tokens;
  }

  trackByModelId(index: number, model: RecommendationDto): string {
    return model.id;
  }
}
