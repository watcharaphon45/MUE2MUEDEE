import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { PosComponent } from './pos.component';
import { InventoryItem } from '../../inventory/inventory.models';

describe('POS paginated cart actions', () => {
  async function createCart() {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    const fixture = TestBed.createComponent(PosComponent);
    fixture.componentInstance.cartItems.set(Array.from({ length: 32 }, (_, index) => ({
      inventoryItem: {
        id: `item-${index}`, sku: `SKU-${index}`, serialNumber: `SN-${index}`,
        brandName: 'Sony', productModelName: `MODEL-${index}`, actualCost: 750,
        conditionGradeCode: 'A'
      } as InventoryItem,
      unitPrice: 1000, discount: 0, subTotal: 1000, grossProfit: 250, marginPercentage: 25, warrantyDays: 30
    })));
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/sticker-templates').flush({ data: [] });
    await fixture.whenStable();
    const next = fixture.nativeElement.querySelector('app-table-pagination [aria-label="หน้าถัดไป"]') as HTMLButtonElement;
    next.click();
    fixture.detectChanges();
    return fixture;
  }

  it('edits and removes the correct desktop row on page two while retaining full-cart totals', async () => {
    const fixture = await createCart();
    const rows = fixture.nativeElement.querySelectorAll('.cart-table tbody tr') as NodeListOf<HTMLElement>;
    expect(rows.length).toBe(15);
    expect(rows[0].textContent).toContain('MODEL-15');
    const discount = rows[0].querySelector('input')!;
    discount.value = '50';
    discount.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.cartItems()[15].discount).toBe(50);
    expect(fixture.componentInstance.cartItems()[0].discount).toBe(0);
    expect(fixture.componentInstance.netAmount()).toBe(31950);
    (fixture.nativeElement.querySelector('.cart-table tbody tr .btn-remove-item') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.cartItems().some(row => row.inventoryItem.id === 'item-15')).toBe(false);
    expect(fixture.componentInstance.cartItems()[0].inventoryItem.id).toBe('item-0');
  });

  it('uses the same global row index for mobile cards', async () => {
    const fixture = await createCart();
    const first = fixture.nativeElement.querySelector('.cart-mobile-item') as HTMLElement;
    const discount = first.querySelector('input')!;
    discount.value = '75';
    discount.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.cartItems()[15].discount).toBe(75);
    (fixture.nativeElement.querySelector('.cart-mobile-item .btn-remove-item-mobile') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.cartItems().some(row => row.inventoryItem.id === 'item-15')).toBe(false);
  });

  it('keeps the cart and does not create a sale when confirmation is cancelled', async () => {
    const fixture = await createCart();
    const component = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    component.payments.set([{ method: 1, methodName: 'เงินสด', amount: 32000 }]);
    const pending = component.submitSale();
    await fixture.whenStable();
    http.expectNone('/api/sales');
    (document.querySelector('.dialog-cancel') as HTMLButtonElement).click();
    await pending;
    expect(component.isSubmitting()).toBe(false);
    expect(component.cartItems().length).toBe(32);
    expect(component.payments().length).toBe(1);
    http.verify();
  });

  it('sends the entire cart once after confirming the sale', async () => {
    const fixture = await createCart();
    const component = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    component.payments.set([{ method: 1, methodName: 'เงินสด', amount: 32000 }]);
    const pending = component.submitSale();
    void component.submitSale();
    await fixture.whenStable();
    expect(document.querySelector('app-action-dialog')?.textContent).toContain('32,000.00');
    http.expectNone('/api/sales');
    (document.querySelector('.dialog-confirm') as HTMLButtonElement).click();
    await pending;
    const request = http.expectOne('/api/sales');
    expect(request.request.body.items.length).toBe(32);
    request.flush({ data: { id: 'sale-1', saleNumber: 'SO-2611-0001', status: 2, payments: [] } });
    expect(component.successSaleNumber()).toBe('SO-2611-0001');
    expect(component.isSubmitting()).toBe(false);
    http.verify();
  });

  it('keeps the same row and input DOM node across consecutive discount edits', async () => {
    const fixture = await createCart();
    const rows = fixture.nativeElement.querySelectorAll('.cart-table tbody tr') as NodeListOf<HTMLElement>;
    const row = rows[0];
    const input = row.querySelector('input') as HTMLInputElement;

    for (const value of ['5', '50', '500']) {
      input.value = value;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    }

    const updatedRows = fixture.nativeElement.querySelectorAll('.cart-table tbody tr') as NodeListOf<HTMLElement>;
    expect(updatedRows[0]).toBe(row);
    expect(updatedRows[0].querySelector('input')).toBe(input);
    expect(fixture.componentInstance.cartItems()[15].discount).toBe(500);
    expect(fixture.componentInstance.cartItems()[15].subTotal).toBe(500);
  });

  it('adjusts row discount with quick amount buttons and clamps between 0 and unitPrice', async () => {
    const fixture = await createCart();
    const row = fixture.nativeElement.querySelector('.cart-table tbody tr') as HTMLElement;
    const input = row.querySelector('input') as HTMLInputElement;
    const findQuickBtn = (label: string) =>
      Array.from(row.querySelectorAll('.discount-quick-btn') as NodeListOf<HTMLButtonElement>)
        .find(btn => btn.textContent?.trim() === label)!;

    findQuickBtn('+100').click();
    fixture.detectChanges();
    expect(input.value).toBe('100.00');

    findQuickBtn('+500').click();
    fixture.detectChanges();
    expect(input.value).toBe('600.00');

    findQuickBtn('-100').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.cartItems()[15].discount).toBe(500);
    expect(input.value).toBe('500.00');

    findQuickBtn('+500').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.cartItems()[15].discount).toBe(1000);
    expect(input.value).toBe('1,000.00');
    expect(findQuickBtn('+500').disabled).toBe(true);

    input.dispatchEvent(new FocusEvent('focus'));
    input.value = '10000';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.cartItems()[15].discount).toBe(1000);
    expect(input.value).toBe('1000');

    input.dispatchEvent(new FocusEvent('blur'));
    findQuickBtn('ล้าง').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.cartItems()[15].discount).toBe(0);
    expect(fixture.componentInstance.cartItems()[15].subTotal).toBe(1000);
    expect(input.value).toBe('0.00');
  });

  it('switches between baht and percent modes and applies percentage presets accurately', async () => {
    const fixture = await createCart();
    const row = fixture.nativeElement.querySelector('.cart-table tbody tr') as HTMLElement;
    const findModeBtn = (label: string) =>
      Array.from(row.querySelectorAll('.discount-mode-btn') as NodeListOf<HTMLButtonElement>)
        .find(btn => btn.textContent?.trim() === label)!;

    findModeBtn('%').click();
    fixture.detectChanges();

    const tenPctBtn = Array.from(row.querySelectorAll('.discount-quick-btn') as NodeListOf<HTMLButtonElement>)
      .find(btn => btn.textContent?.trim() === '10%')!;
    tenPctBtn.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.cartItems()[15].discountMode).toBe('percent');
    expect(fixture.componentInstance.cartItems()[15].discount).toBe(100);
    expect(fixture.componentInstance.cartItems()[15].subTotal).toBe(900);
    expect(fixture.componentInstance.cartItems()[15].grossProfit).toBe(150);

    const input = row.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('10.00');

    input.value = '150';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.cartItems()[15].discountInput).toBe(100);
    expect(fixture.componentInstance.cartItems()[15].discount).toBe(1000);
    expect(fixture.componentInstance.cartItems()[15].subTotal).toBe(0);
    expect(input.value).toBe('100.00');

    findModeBtn('฿').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.cartItems()[15].discountMode).toBe('amount');
    expect(fixture.componentInstance.cartItems()[15].discount).toBe(1000);
    expect(input.value).toBe('1,000.00');
  });
});
