/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response, type NextFunction } from 'express'
import path from 'path'
import fs from 'fs'

// ⚠️ DEMO ONLY — intentionally vulnerable.
// This route exists solely to demonstrate Semgrep's "Block" policy mode gating
// a GitLab merge request. User-controlled input (req.query.file) flows directly
// into path.join, enabling path traversal (e.g. ?file=../../etc/passwd).
// Semgrep rule triggered: javascript.lang.security.audit.path-traversal.path-join-resolve-traversal
// DO NOT MERGE — this is expected to be blocked by the security gate.
module.exports = function demoFileFetch () {
  return (req: Request, res: Response, next: NextFunction) => {
    const file = req.query.file as string
    const filePath = path.join(__dirname, '../uploads/', file)
    fs.readFile(filePath, 'utf-8', (err, data) => {
      if (err) {
        next(err)
        return
      }
      res.send(data)
    })
  }
}
