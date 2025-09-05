import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonthlyStatementReportExtendedComponent } from './monthly-statement-report-extended.component';

describe('MonthlyStatementReportExtendedComponent', () => {
  let component: MonthlyStatementReportExtendedComponent;
  let fixture: ComponentFixture<MonthlyStatementReportExtendedComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MonthlyStatementReportExtendedComponent]
    });
    fixture = TestBed.createComponent(MonthlyStatementReportExtendedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
