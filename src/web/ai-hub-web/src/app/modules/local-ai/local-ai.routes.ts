import { Routes } from '@angular/router';
import { SectionPlaceholder } from '../../shared/components/section-placeholder.component';
import { HardwareComponent } from './hardware/hardware.component';
import { RuntimesComponent } from './runtimes/runtimes.component';
import { VramCalculatorComponent } from './vram-calculator/vram-calculator.component';
import { CanIRunItComponent } from './can-i-run-it/can-i-run-it.component';
import { CloudVsLocalComponent } from './cloud-vs-local/cloud-vs-local.component';

export const LOCAL_AI_ROUTES: Routes = [
  { path: '', component: SectionPlaceholder, data: {
    title: 'Local AI',
    subtitle: 'Run models on your own hardware (§15).',
    links: [
      { label: 'Models', route: 'models' },
      { label: 'Hardware Calculator', route: 'hardware-calculator' },
      { label: 'VRAM/RAM Calculator', route: 'vram-calculator' },
      { label: 'Compatibility', route: 'compatibility' },
      { label: 'Benchmarks', route: 'benchmarks' },
      { label: 'Runners', route: 'runtimes' },
      { label: 'Guides', route: 'guides' },
      { label: 'Can I Run It?', route: 'can-i-run-it' }
    ]
  } },
  { path: 'hardware', component: HardwareComponent, data: {
    title: 'Hardware', subtitle: 'GPUs, Apple Silicon, CPUs for local AI (§23).' } },
  { path: 'hardware/:slug', component: HardwareComponent, data: {
    title: 'Hardware Detail', subtitle: 'Device specs (§23).' } },
  { path: 'runtimes', component: RuntimesComponent, data: {
    title: 'Runtimes', subtitle: 'Local inference runtimes (§19).' } },
  { path: 'runtimes/:slug', component: RuntimesComponent, data: {
    title: 'Runtime Detail', subtitle: 'Runtime details (§19).' } },
  { path: 'vram-calculator', component: VramCalculatorComponent, data: {
    title: 'VRAM / RAM Calculator', subtitle: 'Estimate memory requirements (§16, §17).' } },
  { path: 'can-i-run-it', component: CanIRunItComponent, data: {
    title: 'Can I Run It?', subtitle: 'Check if your hardware can run a model (§16).' } },
  { path: 'cloud-vs-local', component: CloudVsLocalComponent, data: {
    title: 'Cloud vs Local', subtitle: 'Compare cost, privacy, speed (§24).' } }
];