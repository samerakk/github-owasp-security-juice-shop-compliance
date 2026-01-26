/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { TranslateModule } from '@ngx-translate/core'
import { HttpClientTestingModule } from '@angular/common/http/testing'
import { CookieModule, CookieService } from 'ngx-cookie'

import { type ComponentFixture, fakeAsync, TestBed, waitForAsync } from '@angular/core/testing'

import { WelcomeBannerComponent } from './welcome-banner.component'
import { MatDialogRef } from '@angular/material/dialog'
import { MatIconModule } from '@angular/material/icon'
import { MatTooltipModule } from '@angular/material/tooltip'
import { of, throwError } from 'rxjs'
import { ConfigurationService } from '../Services/configuration.service'

describe('WelcomeBannerComponent', () => {
  let component: WelcomeBannerComponent
  let fixture: ComponentFixture<WelcomeBannerComponent>
  let cookieService: any
  let matDialogRef: MatDialogRef<WelcomeBannerComponent>
  let configurationService: any

  beforeEach(waitForAsync(() => {
    configurationService = jasmine.createSpyObj('ConfigurationService', ['getApplicationConfiguration'])
    configurationService.getApplicationConfiguration.and.returnValue(of({ application: { } }))
    matDialogRef = jasmine.createSpyObj('MatDialogRef', ['close'])
    TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot(),
        CookieModule.forRoot(),
        HttpClientTestingModule,
        MatIconModule,
        MatTooltipModule
      ],
      declarations: [WelcomeBannerComponent],
      providers: [
        { provide: MatDialogRef, useValue: matDialogRef },
        { provide: ConfigurationService, useValue: configurationService },
        CookieService
      ]
    })
      .compileComponents()

    cookieService = TestBed.inject(CookieService)
  }))

  beforeEach(() => {
    fixture = TestBed.createComponent(WelcomeBannerComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })

  it('should not dismiss if cookie not set', () => {
    component.ngOnInit()
    expect(matDialogRef.close).toHaveBeenCalledTimes(0)
  })

  it('should dismiss and add cookie when closed', () => {
    component.closeWelcome()
    expect(cookieService.get('welcomebanner_status')).toBe('dismiss')
    expect(matDialogRef.close).toHaveBeenCalled()
  })

  it('should dismiss and add cookie when starting hacking instructor', () => {
    component.startHackingInstructor()
    expect(cookieService.get('welcomebanner_status')).toBe('dismiss')
    expect(matDialogRef.close).toHaveBeenCalled()
  })

  it('should set banner properties as obtained from configuration', () => {
    configurationService.getApplicationConfiguration.and.returnValue(of({ application: { welcomeBanner: { title: 'Title', message: 'Message' } } }))
    component.ngOnInit()

    expect(component.title).toBe('Title')
    expect(component.message).toBe('Message')
  })

  it('should show hacking instructor if enabled in configuration', () => {
    configurationService.getApplicationConfiguration.and.returnValue(of({ hackingInstructor: { isEnabled: true } }))
    component.ngOnInit()

    expect(component.showHackingInstructor).toBe(true)
  })

  it('should prevent dismissing banner in tutorial mode', () => {
    configurationService.getApplicationConfiguration.and.returnValue(of({ challenges: { restrictToTutorialsFirst: true }, hackingInstructor: { isEnabled: true } }))
    component.ngOnInit()

    expect(component.dialogRef.disableClose).toBe(true)
    expect(component.showDismissBtn).toBe(false)
  })

  it('should log error on failure in retrieving configuration from backend', fakeAsync(() => {
    configurationService.getApplicationConfiguration.and.returnValue(throwError('Error'))
    console.log = jasmine.createSpy('log')
    component.ngOnInit()
    expect(console.log).toHaveBeenCalledWith('Error')
  }))

  it('should display Apple Pomace (No Sugar) promotional banner content', () => {
    configurationService.getApplicationConfiguration.and.returnValue(of({
      application: {
        welcomeBanner: {
          title: 'Welcome to OWASP Juice Shop!',
          message: "<p>Being a web application with a vast number of intended security vulnerabilities, the <strong>OWASP Juice Shop</strong> is supposed to be the opposite of a best practice or template application for web developers: It is an awareness, training, demonstration and exercise tool for security risks in modern web applications. The <strong>OWASP Juice Shop</strong> is an open-source project hosted by the non-profit <a href='https://owasp.org' target='_blank'>Open Web Application Security Project (OWASP)</a> and is developed and maintained by volunteers. Check out the link below for more information and documentation on the project.</p><div style='background: linear-gradient(135deg, #4CAF50, #8BC34A); padding: 15px; margin: 20px 0; border-radius: 8px; color: white; text-align: center; box-shadow: 0 4px 8px rgba(0,0,0,0.2);'><h2 style='margin: 0 0 10px 0; color: white;'>🍎 NEW LAUNCH: Apple Pomace (No Sugar) 🍎</h2><p style='margin: 0; font-size: 16px; font-weight: bold;'>Healthy choice with <span style='background: #FF5722; padding: 2px 8px; border-radius: 4px;'>50% OFF</span> limited-time discount!</p><p style='margin: 5px 0 0 0; font-size: 14px;'>Perfect for health-conscious customers - now available in our product catalog!</p></div><h1><a href='https://owasp-juice.shop' target='_blank'>https://owasp-juice.shop</a></h1>"
        }
      },
      hackingInstructor: {
        isEnabled: true
      },
      challenges: {
        restrictToTutorialsFirst: false
      }
    }))
    component.ngOnInit()
    
    expect(component.message).toContain('Apple Pomace (No Sugar)')
    expect(component.message).toContain('50% OFF')
    expect(component.message).toContain('NEW LAUNCH')
    expect(component.message).toContain('health-conscious customers')
    expect(component.message).toContain('limited-time discount')
  })

  it('should verify promotional banner styling for Apple Pomace (No Sugar)', () => {
    configurationService.getApplicationConfiguration.and.returnValue(of({
      application: {
        welcomeBanner: {
          title: 'Welcome to OWASP Juice Shop!',
          message: "<div style='background: linear-gradient(135deg, #4CAF50, #8BC34A); padding: 15px; margin: 20px 0; border-radius: 8px; color: white; text-align: center; box-shadow: 0 4px 8px rgba(0,0,0,0.2);'><h2 style='margin: 0 0 10px 0; color: white;'>🍎 NEW LAUNCH: Apple Pomace (No Sugar) 🍎</h2><p style='margin: 0; font-size: 16px; font-weight: bold;'>Healthy choice with <span style='background: #FF5722; padding: 2px 8px; border-radius: 4px;'>50% OFF</span> limited-time discount!</p></div>"
        }
      },
      hackingInstructor: {
        isEnabled: true
      },
      challenges: {
        restrictToTutorialsFirst: false
      }
    }))
    component.ngOnInit()
    
    // Verify promotional styling elements
    expect(component.message).toContain('linear-gradient(135deg, #4CAF50, #8BC34A)')
    expect(component.message).toContain('border-radius: 8px')
    expect(component.message).toContain('text-align: center')
    expect(component.message).toContain('background: #FF5722')
    expect(component.message).toContain('🍎')
  })

  it('should handle configuration without promotional content', () => {
    configurationService.getApplicationConfiguration.and.returnValue(of({
      application: {
        welcomeBanner: {
          title: 'Standard Welcome',
          message: 'Standard welcome message without promotions'
        }
      },
      hackingInstructor: {
        isEnabled: true
      },
      challenges: {
        restrictToTutorialsFirst: false
      }
    }))
    component.ngOnInit()
    
    expect(component.title).toBe('Standard Welcome')
    expect(component.message).toBe('Standard welcome message without promotions')
    expect(component.message).not.toContain('Apple Pomace')
    expect(component.message).not.toContain('50% OFF')
  })
})
