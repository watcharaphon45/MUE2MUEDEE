import { TablePaginationComponent } from '../../shared/components/table-pagination/table-pagination.component';
import { businessDateInput, apiDateBoundary } from '../../core/models/business-date';
import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ReportsService } from './reports.service';
import { AuthService } from '../../core/auth/auth.service';
import { StoreService } from '../store/store.service';
import { formatStoreHeader } from '../../shared/utils/thai-baht-text';
import { DatepickerComponent, StatusBadgeComponent } from '../../shared/components';
import { SalesReportQuery } from './reports.models';

type ReportTab = 'sales' | 'aging' | 'storefront';
type PresetPeriod = 'today' | 'week' | 'month' | 'last30' | 'custom';

@Component({
  selector: 'app-reports-dashboard',
  standalone: true,
  imports: [TablePaginationComponent, CommonModule, FormsModule, RouterLink, StatusBadgeComponent, DatepickerComponent],
  templateUrl: './reports-dashboard.component.html',
  styleUrl: './reports-dashboard.component.css'
})
export class ReportsDashboardComponent implements OnInit {
  protected readonly reportsService = inject(ReportsService);
  protected readonly authService = inject(AuthService);
  private readonly storeService = inject(StoreService);
  private readonly route = inject(ActivatedRoute);

  readonly printNow = signal<Date>(new Date());

  readonly activeTab = signal<ReportTab>('sales');
  readonly selectedPeriod = signal<PresetPeriod>('month');

  // Custom date filters
  startDateInput = '';
  endDateInput = '';

  // Aging filter
  readonly selectedAgingBucket = signal<string>('all');

  ngOnInit(): void {
    const requestedTab = this.route.snapshot.queryParamMap.get('tab');
    if (requestedTab === 'aging' || requestedTab === 'storefront' || requestedTab === 'sales') {
      this.activeTab.set(requestedTab);
    }
    this.applyPeriod(requestedTab === 'storefront' ? 'last30' : 'month');
    this.reportsService.loadStockAgingReport().subscribe();
  }

  setTab(tab: ReportTab): void {
    this.activeTab.set(tab);
    if (tab === 'aging') {
      this.reportsService.loadStockAgingReport().subscribe();
    } else if (tab === 'storefront') {
      this.refreshStorefront();
    } else {
      this.refreshSales();
    }
  }

  applyPeriod(period: PresetPeriod): void {
    this.selectedPeriod.set(period);
    const now = new Date();

    if (period === 'today') {
      const todayStr = businessDateInput(now);
      this.startDateInput = todayStr;
      this.endDateInput = todayStr;
    } else if (period === 'week') {
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      this.startDateInput = businessDateInput(sevenDaysAgo);
      this.endDateInput = businessDateInput(now);
    } else if (period === 'month') {
      const firstDay = businessDateInput(now).slice(0, 7) + '-01';
      this.startDateInput = firstDay;
      this.endDateInput = businessDateInput(now);
    } else if (period === 'last30') {
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      this.startDateInput = businessDateInput(thirtyDaysAgo);
      this.endDateInput = businessDateInput(now);
    }

    if (this.activeTab() === 'storefront') {
      this.refreshStorefront();
    } else {
      this.refreshSales();
    }
  }

  onCustomDateChange(): void {
    this.selectedPeriod.set('custom');
    if (this.activeTab() === 'storefront') {
      this.refreshStorefront();
    } else {
      this.refreshSales();
    }
  }

  refreshSales(): void {
    const query: SalesReportQuery = {};
    if (this.startDateInput) {
      query.startDate = apiDateBoundary(this.startDateInput);
    }
    if (this.endDateInput) {
      query.endDate = apiDateBoundary(this.endDateInput, true);
    }
    this.reportsService.loadSalesReport(query).subscribe();
  }

  refreshStorefront(): void {
    const startDate = this.startDateInput ? apiDateBoundary(this.startDateInput) : undefined;
    const endDate = this.endDateInput ? apiDateBoundary(this.endDateInput, true) : undefined;
    this.reportsService.loadStorefrontReport(startDate, endDate).subscribe();
  }

  getMaxDailyStoreViews(): number {
    const trend = this.reportsService.storefrontReport()?.dailyTrend ?? [];
    return trend.reduce((max, day) => Math.max(max, day.storeViews), 1);
  }

  exportSalesCsv(): void {
    const query: SalesReportQuery = {};
    if (this.startDateInput) {
      query.startDate = apiDateBoundary(this.startDateInput);
    }
    if (this.endDateInput) {
      query.endDate = apiDateBoundary(this.endDateInput, true);
    }
    this.reportsService.downloadSalesReportCsv(query).subscribe();
  }

  exportAgingCsv(): void {
    this.reportsService.downloadStockAgingCsv().subscribe();
  }

  storeHeader() {
    return formatStoreHeader(
      this.storeService.currentStoreDetails(),
      this.authService.currentStore()?.storeName
    );
  }

  printCurrentReport(): void {
    this.printNow.set(new Date());
    this.storeService.ensureStoreDetailsLoaded().subscribe(() => {
      setTimeout(() => window.print(), 50);
    });
  }

  getFilteredAgingItems() {
    const report = this.reportsService.stockAgingReport();
    if (!report) return [];
    const bucket = this.selectedAgingBucket();
    if (bucket === 'all') return report.agingItems;
    if (bucket === 'over60') return report.agingItems.filter(i => i.daysInStock >= 61);
    if (bucket === 'over90') return report.agingItems.filter(i => i.daysInStock >= 91);
    return report.agingItems;
  }
}
