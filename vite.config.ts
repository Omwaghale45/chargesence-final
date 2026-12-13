import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// Vite plugin to route /api/* requests to serverless handlers during local development
function apiDevPlugin() {
  return {
    name: 'vite-plugin-chargesense-api',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        if (!req.url?.startsWith('/api/')) {
          return next()
        }

        const urlPath = req.url.split('?')[0]
        
        try {
          // Parse request body for POST/PUT requests
          let body = {}
          if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
            const buffers = []
            for await (const chunk of req) {
              buffers.push(chunk)
            }
            const dataStr = Buffer.concat(buffers).toString()
            try {
              body = dataStr ? JSON.parse(dataStr) : {}
            } catch {
              body = dataStr
            }
          }

          // Mock Vercel req/res helpers
          const queryParams: Record<string, string> = {}
          if (req.url.includes('?')) {
            const qs = req.url.split('?')[1]
            new URLSearchParams(qs).forEach((v, k) => {
              queryParams[k] = v
            })
          }

          const extendedReq = Object.assign(req, {
            body,
            query: queryParams,
            cookies: {}
          })

          const extendedRes = Object.assign(res, {
            status(code: number) {
              res.statusCode = code
              return extendedRes
            },
            json(data: any) {
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify(data))
              return extendedRes
            },
            send(data: any) {
              res.end(data)
              return extendedRes
            }
          })

          // Route to matching endpoint file
          let handlerModule: any = null

          if (urlPath === '/api/auth/driver-sync') {
            handlerModule = await import('./api/auth/driver-sync')
          } else if (urlPath === '/api/auth/manager-login') {
            handlerModule = await import('./api/auth/manager-login')
          } else if (urlPath === '/api/auth/login') {
            handlerModule = await import('./api/auth/login')
          } else if (urlPath === '/api/auth/register') {
            handlerModule = await import('./api/auth/register')
          } else if (urlPath === '/api/bookings') {
            handlerModule = await import('./api/bookings/index')
          } else if (urlPath === '/api/proposals') {
            handlerModule = await import('./api/proposals/index')
          } else if (urlPath === '/api/proposals/like') {
            handlerModule = await import('./api/proposals/like')
          } else if (urlPath === '/api/telemetry') {
            handlerModule = await import('./api/telemetry/index')
          } else if (urlPath === '/api/stations') {
            handlerModule = await import('./api/stations/index')
          } else if (urlPath === '/api/stations/register') {
            handlerModule = await import('./api/stations/register')
          } else if (urlPath === '/api/chargers') {
            handlerModule = await import('./api/chargers/index')
          } else if (urlPath === '/api/ev-models') {
            handlerModule = await import('./api/ev-models/index')
          } else if (urlPath === '/api/users/profile') {
            handlerModule = await import('./api/users/profile')
          } else if (urlPath === '/api/articles') {
            handlerModule = await import('./api/articles/index')
          } else if (urlPath === '/api/gnn/recommendations') {
            handlerModule = await import('./api/gnn/recommendations')
          } else if (urlPath === '/api/invoices') {
            handlerModule = await import('./api/invoices/index')
          } else if (urlPath === '/api/grid/monitoring') {
            handlerModule = await import('./api/grid/monitoring')
          } else if (urlPath === '/api/grid/pauses') {
            handlerModule = await import('./api/grid/pauses')
          } else if (urlPath === '/api/tariffs') {
            handlerModule = await import('./api/tariffs/index')
          } else if (urlPath === '/api/sessions') {
            handlerModule = await import('./api/sessions/index')
          } else if (urlPath === '/api/sessions/start') {
            handlerModule = await import('./api/sessions/start')
          } else if (urlPath === '/api/sessions/stop') {
            handlerModule = await import('./api/sessions/stop')
          }

          if (handlerModule && typeof handlerModule.default === 'function') {
            await handlerModule.default(extendedReq, extendedRes)
            return
          }
        } catch (err: any) {
          console.error('API Dev Middleware Error:', err)
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: err.message }))
          return
        }

        next()
      })
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load server-side env vars (including MONGODB_URI from .env.local) into Node process.env only
  const env = loadEnv(mode, process.cwd(), '');
  if (env.MONGODB_URI && !process.env.MONGODB_URI) {
    process.env.MONGODB_URI = env.MONGODB_URI;
  }
  if (env.MONGODB_DB && !process.env.MONGODB_DB) {
    process.env.MONGODB_DB = env.MONGODB_DB;
  }

  return {
    plugins: [react(), apiDevPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  };
})
