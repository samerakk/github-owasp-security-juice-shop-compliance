/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import frisby = require('frisby')
import { expect } from '@jest/globals'
const security = require('../../lib/insecurity')

const REST_URL = 'http://localhost:3000/rest'
const jsonHeader = { 'content-type': 'application/json' }
let authHeader: { Authorization: string, 'content-type': string }

beforeAll(() => {
  return frisby.post(REST_URL + '/user/login', {
    headers: jsonHeader,
    body: {
      email: 'jim@juice-sh.op',
      password: 'ncc-1701'
    }
  })
    .expect('status', 200)
    .then(({ json }) => {
      authHeader = { Authorization: 'Bearer ' + json.authentication.token, 'content-type': 'application/json' }
    })
})

describe('/rest/basket/:id - SQL Injection Security Tests', () => {
  it('should handle SQL injection attempts in basket ID parameter', () => {
    const sqlInjectionPayloads = [
      "1'; DROP TABLE Baskets; --",
      "1' OR '1'='1",
      "1' UNION SELECT * FROM Users --",
      "1'; INSERT INTO Baskets VALUES (999, 'hacked'); --",
      "1' AND (SELECT COUNT(*) FROM Users) > 0 --",
      "1' OR 1=1 --",
      "1'; UPDATE Users SET email='hacked@evil.com' WHERE id=1; --",
      "1' UNION ALL SELECT NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL--"
    ]

    // Test each SQL injection payload
    const promises = sqlInjectionPayloads.map(payload => {
      return frisby.get(REST_URL + '/basket/' + encodeURIComponent(payload), { headers: authHeader })
        .expect('status', 200)
        .expect('header', 'content-type', /application\/json/)
        .then(({ json }) => {
          // Should return empty data (basket not found) rather than causing SQL injection
          expect(json.data).toEqual({})
        })
    })

    return Promise.all(promises)
  })

  it('should handle special characters in basket ID without SQL injection', () => {
    const specialCharPayloads = [
      "1'2",
      "1\"2", 
      "1;2",
      "1--2",
      "1/**/2",
      "1\\2",
      "1%002",
      "1\x002"
    ]

    const promises = specialCharPayloads.map(payload => {
      return frisby.get(REST_URL + '/basket/' + encodeURIComponent(payload), { headers: authHeader })
        .expect('status', 200)
        .expect('header', 'content-type', /application\/json/)
        .then(({ json }) => {
          // Should return empty data (basket not found) - special chars treated as literal values
          expect(json.data).toEqual({})
        })
    })

    return Promise.all(promises)
  })

  it('should handle extremely long basket ID values without causing issues', () => {
    const longId = 'A'.repeat(10000) // Very long string
    
    return frisby.get(REST_URL + '/basket/' + encodeURIComponent(longId), { headers: authHeader })
      .expect('status', 200)
      .expect('header', 'content-type', /application\/json/)
      .then(({ json }) => {
        expect(json.data).toEqual({})
      })
  })

  it('should handle Unicode and international characters in basket ID', () => {
    const unicodePayloads = [
      "1测试",
      "1🚀",
      "1αβγ",
      "1العربية",
      "1русский"
    ]

    const promises = unicodePayloads.map(payload => {
      return frisby.get(REST_URL + '/basket/' + encodeURIComponent(payload), { headers: authHeader })
        .expect('status', 200)
        .expect('header', 'content-type', /application\/json/)
        .then(({ json }) => {
          expect(json.data).toEqual({})
        })
    })

    return Promise.all(promises)
  })

  it('should handle null bytes and control characters in basket ID', () => {
    const controlCharPayloads = [
      "1\x00",
      "1\n",
      "1\r",
      "1\t",
      "1\x1f"
    ]

    const promises = controlCharPayloads.map(payload => {
      return frisby.get(REST_URL + '/basket/' + encodeURIComponent(payload), { headers: authHeader })
        .expect('status', 200)
        .expect('header', 'content-type', /application\/json/)
        .then(({ json }) => {
          expect(json.data).toEqual({})
        })
    })

    return Promise.all(promises)
  })

  it('should handle boolean SQL injection attempts', () => {
    const booleanSqlPayloads = [
      "1' OR 1=1 --",
      "1' OR 'a'='a",
      "1' OR true --",
      "1' OR 1 --",
      "1' OR 2>1 --"
    ]

    const promises = booleanSqlPayloads.map(payload => {
      return frisby.get(REST_URL + '/basket/' + encodeURIComponent(payload), { headers: authHeader })
        .expect('status', 200)
        .expect('header', 'content-type', /application\/json/)
        .then(({ json }) => {
          // Should not return all baskets (which would indicate successful boolean SQL injection)
          expect(json.data).toEqual({})
        })
    })

    return Promise.all(promises)
  })

  it('should handle time-based SQL injection attempts without delays', () => {
    const timingPayloads = [
      "1'; WAITFOR DELAY '00:00:05' --",
      "1' OR (SELECT SLEEP(5)) --",
      "1'; SELECT pg_sleep(5) --"
    ]

    const promises = timingPayloads.map(payload => {
      const startTime = Date.now()
      
      return frisby.get(REST_URL + '/basket/' + encodeURIComponent(payload), { headers: authHeader })
        .expect('status', 200)
        .expect('header', 'content-type', /application\/json/)
        .then(({ json }) => {
          const endTime = Date.now()
          const duration = endTime - startTime
          
          // Should not cause significant delays (indicating time-based SQL injection failed)
          expect(duration).toBeLessThan(2000) // Less than 2 seconds
          expect(json.data).toEqual({})
        })
    })

    return Promise.all(promises)
  })

  it('should handle UNION-based SQL injection attempts', () => {
    const unionPayloads = [
      "1' UNION SELECT 1,2,3,4,5 --",
      "1' UNION ALL SELECT NULL,username,password,NULL,NULL FROM Users --",
      "1' UNION SELECT * FROM Users WHERE '1'='1",
      "1' UNION SELECT id,email,password,NULL,NULL FROM Users --"
    ]

    const promises = unionPayloads.map(payload => {
      return frisby.get(REST_URL + '/basket/' + encodeURIComponent(payload), { headers: authHeader })
        .expect('status', 200)
        .expect('header', 'content-type', /application\/json/)
        .then(({ json }) => {
          // Should not return user data or other sensitive information
          expect(json.data).toEqual({})
          
          // Verify response structure is consistent with normal basket response
          expect(json).toHaveProperty('status')
          expect(json).toHaveProperty('data')
        })
    })

    return Promise.all(promises)
  })

  it('should maintain consistent response structure for all injection attempts', () => {
    const testPayloads = [
      "1", // Normal case
      "999", // Non-existent basket
      "1'; DROP TABLE Baskets; --", // SQL injection
      "1' OR 1=1 --", // Boolean injection
      "1' UNION SELECT * FROM Users --" // Union injection
    ]

    const promises = testPayloads.map(payload => {
      return frisby.get(REST_URL + '/basket/' + encodeURIComponent(payload), { headers: authHeader })
        .expect('status', 200)
        .expect('header', 'content-type', /application\/json/)
        .then(({ json }) => {
          // All responses should have consistent structure
          expect(json).toHaveProperty('status')
          expect(json).toHaveProperty('data')
          
          // Response should be either a basket object or empty object
          if (json.data && typeof json.data === 'object') {
            if (Object.keys(json.data).length > 0) {
              expect(json.data).toHaveProperty('id')
            }
          }
        })
    })

    return Promise.all(promises)
  })

  it('should not leak database errors for malformed queries', () => {
    const malformedPayloads = [
      "1'; INVALID SQL SYNTAX; --",
      "1' AND INVALID_FUNCTION() --",
      "1' GROUP BY INVALID_COLUMN --"
    ]

    const promises = malformedPayloads.map(payload => {
      return frisby.get(REST_URL + '/basket/' + encodeURIComponent(payload), { headers: authHeader })
        .expect('status', 200)
        .expect('header', 'content-type', /application\/json/)
        .then(({ json, body }) => {
          // Should not contain database error messages
          expect(body).not.toMatch(/SQL/i)
          expect(body).not.toMatch(/database/i)
          expect(body).not.toMatch(/syntax error/i)
          expect(body).not.toMatch(/sqlite/i)
          expect(body).not.toMatch(/sequelize/i)
          
          expect(json.data).toEqual({})
        })
    })

    return Promise.all(promises)
  })
})
