/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { fakeAsync, inject, TestBed, tick } from '@angular/core/testing'
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing'
import { ConfigurationService } from './configuration.service'

describe('ConfigurationService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ConfigurationService]
    })
  })

  it('should be created', inject([ConfigurationService], (service: ConfigurationService) => {
    expect(service).toBeTruthy()
  }))

  it('should get application configuration directly from the rest api',
    inject([ConfigurationService, HttpTestingController],
      fakeAsync((service: ConfigurationService, httpMock: HttpTestingController) => {
        let res: any
        service.getApplicationConfiguration().subscribe(data => { res = data })

        const req = httpMock.expectOne('http://localhost:3000/rest/admin/application-configuration')
        req.flush({
          config:
            {
              version: '8.0.0',
              showGitHubLinks: false
            }
        })

        tick()

        const data = res
        expect(data.version).toBe('8.0.0')
        expect(data.showGitHubLink).toBeFalsy()

        httpMock.verify()
      })
    ))

  it('should throw an error on recieving an error from the server',
    inject([ConfigurationService, HttpTestingController],
      fakeAsync((service: ConfigurationService, httpMock: HttpTestingController) => {
        let res: any
        service.getApplicationConfiguration().subscribe(data => {
          console.log(data)
        }, (err) => (res = err))
        const req = httpMock.expectOne('http://localhost:3000/rest/admin/application-configuration')
        req.error(new ErrorEvent('Request failed'), { status: 404, statusText: 'Request failed' })
        tick()

        const error = res
        expect(service.getApplicationConfiguration).toThrow()
        expect(error.status).toBe(404)
        expect(error.statusText).toBe('Request failed')
        httpMock.verify()
      })
    ))

  it('should get application configuration with Apple Pomace promotional banner',
    inject([ConfigurationService, HttpTestingController],
      fakeAsync((service: ConfigurationService, httpMock: HttpTestingController) => {
        let res: any
        service.getApplicationConfiguration().subscribe(data => { res = data })

        const req = httpMock.expectOne('http://localhost:3000/rest/admin/application-configuration')
        req.flush({
          config: {
            application: {
              welcomeBanner: {
                title: 'Welcome to OWASP Juice Shop!',
                message: '<div style="background: linear-gradient(135deg, #4CAF50, #8BC34A);"><h2>🍎 NEW LAUNCH: Apple Pomace (No Sugar) 🍎</h2><p>50% OFF limited-time discount!</p></div>'
              }
            }
          }
        })

        tick()

        expect(res.application.welcomeBanner.message).toContain('Apple Pomace (No Sugar)')
        expect(res.application.welcomeBanner.message).toContain('50% OFF')
        expect(res.application.welcomeBanner.message).toContain('🍎')
        httpMock.verify()
      })
    ))

  it('should handle configuration without promotional content',
    inject([ConfigurationService, HttpTestingController],
      fakeAsync((service: ConfigurationService, httpMock: HttpTestingController) => {
        let res: any
        service.getApplicationConfiguration().subscribe(data => { res = data })

        const req = httpMock.expectOne('http://localhost:3000/rest/admin/application-configuration')
        req.flush({
          config: {
            application: {
              welcomeBanner: {
                title: 'Standard Welcome',
                message: 'Standard welcome message without promotions'
              }
            }
          }
        })

        tick()

        expect(res.application.welcomeBanner.title).toBe('Standard Welcome')
        expect(res.application.welcomeBanner.message).not.toContain('Apple Pomace')
        expect(res.application.welcomeBanner.message).not.toContain('50% OFF')
        httpMock.verify()
      })
    ))

  it('should validate promotional banner styling configuration',
    inject([ConfigurationService, HttpTestingController],
      fakeAsync((service: ConfigurationService, httpMock: HttpTestingController) => {
        let res: any
        service.getApplicationConfiguration().subscribe(data => { res = data })

        const req = httpMock.expectOne('http://localhost:3000/rest/admin/application-configuration')
        req.flush({
          config: {
            application: {
              welcomeBanner: {
                message: '<div style="background: linear-gradient(135deg, #4CAF50, #8BC34A); border-radius: 8px;">Promotional content</div>'
              }
            }
          }
        })

        tick()

        expect(res.application.welcomeBanner.message).toContain('linear-gradient(135deg, #4CAF50, #8BC34A)')
        expect(res.application.welcomeBanner.message).toContain('border-radius: 8px')
        httpMock.verify()
      })
    ))
})
