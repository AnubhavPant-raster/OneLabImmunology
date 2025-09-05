import {
  AfterViewInit,
  Component,
  HostBinding,
  OnDestroy,
  OnInit
} from '@angular/core';
import { AbstractMastersDirective } from '../../masters/base/abstract-masters.directive';
import { Page, Pagination } from 'src/app/supporting_files/shared/models/page';
import { RasterInit } from '../../masters/base/raster-init';
import { MyErrorStateMatcher } from '../../masters/base/error-state-matcher';
import { lisBaseUrl } from 'src/app/supporting_files/shared/util/constants';
import { Observable, Subject, map, startWith } from 'rxjs';
import { Company } from 'src/app/supporting_files/shared/models/company';
import { HttpCoreApiService } from 'src/app/supporting_files/shared/services/common/http-core-api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { FormBuilder, FormControl } from '@angular/forms';
import { PaginationService } from 'src/app/supporting_files/shared/services/common/pagination.service';
import { TranslateService } from '@ngx-translate/core';
import { DomSanitizer } from '@angular/platform-browser';
import { PrintTemplateEnum } from 'src/app/supporting_files/shared/enums/print-template-enum.enum';
import { Material } from 'src/app/supporting_files/shared/models/material';
import { HttpParams } from '@angular/common/http';

@Component({
  selector: 'app-monthly-statement-report-extended',
  templateUrl: './monthly-statement-report-extended.component.html',
  styleUrls: ['./monthly-statement-report-extended.component.scss']
})
export class MonthlyStatementReportExtendedComponent extends AbstractMastersDirective
  implements AfterViewInit, OnInit, OnDestroy {

  @HostBinding('class.full-height') fullHeight = true;

  public rasterInit!: RasterInit;
  public matcher = new MyErrorStateMatcher();
  public onChangeFilterApply = true;

  public displayedColumns: string[] = [
    'id',
    'billnumber',
    'patientName',
    'uhid',
    'visitDate',
    'tests',
    'details',
    'location',
    'client',
    'nicTotal',
    'lisTotal'
  ];

  private monthlyReportUrl = lisBaseUrl + 'getmonthlystatementExtended';
  public clientUrl = lisBaseUrl + 'get-clients';
  public testUrl = lisBaseUrl + 'get-materials-withActive';

  public filteredClientList!: Observable<Company[]>;
  public filteredTestList!: Observable<Material[]>;
  public testList: Material[] = [];

  public nextPageClient$ = new Subject<void>();
  public nextPageTest$ = new Subject<void>();

  public exportTemplateEnum = PrintTemplateEnum.monthlyStatementExtendedReport;

  constructor(
    private coreApiService: HttpCoreApiService,
    public matSnackBar: MatSnackBar,
    public dialog: MatDialog,
    public formBuilder: FormBuilder,
    private paginationService: PaginationService,
    public sanitizer: DomSanitizer,
    private translateService: TranslateService
  ) {
    super(coreApiService, paginationService, matSnackBar, dialog, formBuilder, translateService, sanitizer, true);
  }

  ngOnInit(): void {
    this.filterUtil.setTodayDateAsInitialDate();

    [this.filterUtil.clientControl, this.filterUtil.testControl].forEach(control => {
      this.setValidation(control);
    });

    this.filteredClientList = this.loadEntities(
      this.filterUtil.clientControl,
      this.nextPageClient$,
      this.clientUrl
    );

    this.initTestAutocomplete();
  }

  ngAfterViewInit(): void {
    super.ngAfterViewInit();
    this.initPaginator();
  }

  private initPaginator(): void {
    this.constructPaginationUrl(this.monthlyReportUrl, this.onChangeFilterApply);
    this.getPageableContent();
  }

  private initTestAutocomplete(): void {
    const params = new HttpParams();

    this.coreApiService.getAll<any>(
      this.testUrl,
      (response: any) => {
        const data = response?.content;
        this.testList = Array.isArray(data) ? data : [];

        this.filteredTestList = this.filterUtil.testControl.valueChanges.pipe(
          startWith(''),
          map(value => typeof value === 'string' ? value : value?.name || ''),
          map(name => this.filterTests(name))
        );
      },
      (error: any) => {
        console.error('Failed to load materials:', error);
        this.testList = [];
        this.filteredTestList = this.filterUtil.testControl.valueChanges.pipe(
          startWith(''),
          map(() => [])
        );
      }
    );
  }

  public onScroll(): void {
    this.nextPageClient$.next();
    this.nextPageTest$.next(); 
  }

  public resetToDefaultFilters(): void {
    this.filterUtil.historyFilterFormGroup.reset();
    this.filterUtil.setTodayDateAsInitialDate();
  }

  public displayCompanyFn(company: Company): string {
    return company ? company.name : '';
  }

  public displayTestFn(test: Material): string {
    return test?.name ?? '';
  }

  private filterTests(name: string): Material[] {
    const filterValue = name.toLowerCase();
    return this.testList.filter(test => test?.name?.toLowerCase().includes(filterValue));
  }
}
