import 'dotenv/config'
import fs from 'node:fs'
import { loadEnv, defineConfig } from '@medusajs/framework/utils'

// Load environment variables for the current environment
loadEnv(process.env.NODE_ENV || 'development', process.cwd())

function normalizeHostConnectionUrl(connectionUrl?: string) {
  if (!connectionUrl || !fs.existsSync('/.dockerenv')) {
    return connectionUrl
  }

  try {
    const url = new URL(connectionUrl)

    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
      url.hostname = 'host.docker.internal'
      return url.toString()
    }
  } catch {
    return connectionUrl
  }

  return connectionUrl
}

const minioEndpoint = process.env.MINIO_ENDPOINT || "http://127.0.0.1:9000"
const minioPublicUrl = process.env.MINIO_PUBLIC_URL || "http://localhost:9002"
const minioAccessKey = process.env.MINIO_ACCESS_KEY || "minioadmin"
const minioSecretKey = process.env.MINIO_SECRET_KEY || "minioadmin"
const minioBucket = process.env.MINIO_BUCKET || "medusa-media"
const minioRegion = process.env.MINIO_REGION || "us-east-1"

// ─── URLs ─────────────────────────────────────────────────────────────────
// In production these come from /apps/souilem/backend/.env on the VPS
// In development they fall back to localhost values
const backendUrl    = process.env.MEDUSA_BACKEND_URL   || "http://localhost:9000"
const storeFrontUrl = process.env.STORE_FRONT_URL      || "http://localhost:3000"
const googleCallbackUrl = process.env.GOOGLE_CALLBACK_URL || `${storeFrontUrl}/api/auth/google/callback`

const storeCors = process.env.STORE_CORS || `http://localhost:3000,http://localhost:8000,${storeFrontUrl},https://souilem-lighting.com,https://www.souilem-lighting.com`;
const adminCors = process.env.ADMIN_CORS || `http://localhost:7000,http://localhost:9000,http://localhost:3000,${backendUrl},https://admin.souilem-lighting.com`;
const authCors  = process.env.AUTH_CORS  || `http://localhost:7000,http://localhost:9000,http://localhost:3000,${backendUrl},https://admin.souilem-lighting.com,https://souilem-lighting.com,https://www.souilem-lighting.com`;

console.log(">>> MEDUSA STARTING: Storage Config Check");
console.log(">>> MinIO Endpoint:", minioEndpoint, "| Bucket:", minioBucket);

export default defineConfig({
  projectConfig: {
    databaseUrl: normalizeHostConnectionUrl(process.env.DATABASE_URL),
    redisUrl: normalizeHostConnectionUrl(process.env.REDIS_URL),
    databaseDriverOptions: {
      connection: {
        ssl: false,
      },
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 30000,
    },
    http: {
      storeCors: storeCors,
      adminCors: adminCors,
      authCors: authCors,
      jwtSecret: "supersecret",
      cookieSecret: "supersecret",
    },
    cookieOptions: {
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    },
  },
  admin: {
    disable: false,
    backendUrl: backendUrl,
  },
  modules: [
    // {
    //   resolve: "@medusajs/medusa/promotion",
    // },
    {
      resolve: "@medusajs/medusa/file",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/file-s3",
            id: "s3",
            options: {
              file_url: `${minioPublicUrl}/${minioBucket}`,
              access_key_id: minioAccessKey,
              secret_access_key: minioSecretKey,
              region: minioRegion,
              bucket: minioBucket,
              endpoint: minioEndpoint,
              force_path_style: true, // 📚 TEACHER NOTE: This handles the URL generation!
              additional_client_config: {
                forcePathStyle: true, // 📚 TEACHER NOTE: This is for the actual UPLOAD client!
              },
            },
          },
        ],
      },
    },
    // 📚 TEACHER NOTE: This handles Resend Email Notifications!
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          {
            resolve: "./src/modules/resend",
            id: "resend",
            options: {
              channels: ["email"],
              api_key: process.env.RESEND_API_KEY,
              from: process.env.RESEND_FROM_EMAIL,
            },
          },
        ],
      },
    },
    // 📚 TEACHER NOTE: Restoration of the Auth Module!
    {
      resolve: "@medusajs/medusa/auth",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/auth-emailpass",
            id: "emailpass",
          },
          {
            resolve: "@medusajs/auth-google",
            id: "google",
            options: {
              clientId: process.env.GOOGLE_CLIENT_ID,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET,
              callbackUrl: googleCallbackUrl,
            },
          },
        ],
        // 📚 TEACHER NOTE: This is the Master Secret Lock-In!
        jwt_secret: "supersecret",
        cookie_secret: "supersecret",
      },
    },
    // 🚚 TEACHER NOTE: This enables Manual Shipping/Fulfillment!
    {
      resolve: "@medusajs/medusa/fulfillment",
      options: {
        providers: [
          {
            resolve: "@medusajs/fulfillment-manual",
            id: "manual",
          },
        ],
      },
    },
    // 💰 TEACHER NOTE: This enables Manual Payments (Hand to Hand)!
    {
      resolve: "@medusajs/medusa/payment",
      options: {
        providers: [
          {
            resolve: "./src/modules/manual-payment",
            id: "manual",
          },
        ],
      },
    },
    {
      resolve: "./src/modules/newsletter",
    },
    {
      resolve: "./src/modules/review",
    },
  ],
})