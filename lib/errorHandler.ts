/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response, type NextFunction } from 'express'

/**
 * Sends a standardized error response
 * @param res - Express response object
 * @param statusCode - HTTP status code
 * @param message - Error message
 * @param error - Optional error object for additional details
 */
export function standardErrorResponse (res: Response, statusCode: number, message: string, error?: Error): void {
  const response: { status: string, message: string, error?: string } = {
    status: 'error',
    message
  }

  if (error && process.env.NODE_ENV !== 'production') {
    response.error = error.message
  }

  res.status(statusCode).json(response)
}

/**
 * Wraps async route handlers to catch errors and pass them to error middleware
 * Eliminates the need for try-catch blocks in every async route handler
 * @param fn - Async route handler function
 * @returns Wrapped function that catches errors
 */
export function asyncHandler (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res, next)
    } catch (error) {
      next(error)
    }
  }
}

/**
 * Centralized error handling middleware
 * Processes all errors and sends appropriate HTTP responses
 * @param error - Error object
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export function errorMiddleware (error: any, req: Request, res: Response, next: NextFunction): void {
  // Don't handle if response already sent
  if (res.headersSent) {
    return next(error)
  }

  // Determine status code based on error type
  let statusCode = 500
  let message = 'Internal server error'

  // Validation errors
  if (error.name === 'ValidationError' || error.name === 'SequelizeValidationError') {
    statusCode = 400
    message = 'Validation error'
  }

  // Authentication errors
  if (error.name === 'UnauthorizedError' || error.message?.includes('Unauthorized') || error.message?.includes('authentication')) {
    statusCode = 401
    message = 'Unauthorized'
  }

  // Authorization errors
  if (error.message?.includes('Forbidden') || error.message?.includes('permission')) {
    statusCode = 403
    message = 'Forbidden'
  }

  // Not found errors
  if (error.name === 'NotFoundError' || error.message?.includes('not found') || error.message?.includes('does not exist')) {
    statusCode = 404
    message = 'Not found'
  }

  // Conflict errors
  if (error.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409
    message = 'Resource already exists'
  }

  // Use error message if available and not in production
  if (error.message && process.env.NODE_ENV !== 'production') {
    message = error.message
  }

  // Use error status code if explicitly set
  if (error.statusCode) {
    statusCode = error.statusCode
  }

  // Log error for debugging
  console.error('Error:', {
    message: error.message,
    stack: error.stack,
    statusCode,
    path: req.path,
    method: req.method
  })

  // Send standardized error response
  standardErrorResponse(res, statusCode, message, error)
}
