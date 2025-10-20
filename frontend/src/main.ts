/* * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors. * SPDX-License-Identifier: MIT */
import { enableProdMode } from '@angular/core'
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic'
import { AppModule } from './app/app.module'
import { environment } from './environments/environment'

if (environment.production) { 
  enableProdMode()
}

platformBrowserDynamic().bootstrapModule(AppModule)
  .then(() => {
    // Initialize promotional features
    console.log('🍎 Apple Juice Promotion: 50% OFF for 3 days!')
    
    // Add promotional theme class to body
    document.body.classList.add('promotional-theme')
    
    // Log promotion status for debugging
    if (localStorage.getItem('promotional-banner-closed')) {
      console.log('Promotional banner was previously closed by user')
    }
  })
  .catch((err: Error) => console.log(err))