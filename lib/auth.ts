import { betterAuth } from "better-auth"
import { APIError, createAuthMiddleware, getOAuthState } from "better-auth/api"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { jwt } from "better-auth/plugins"
import { nextCookies } from "better-auth/next-js"
import { MongoClient } from "mongodb"

const client = new MongoClient(
  process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017"
)

// Connect eagerly so a failed cold start doesn't leave a permanently closed client cached.
await client.connect()

const db = client.db(process.env.MONGODB_DB ?? "pizza_hub")

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/
const SELF_SERVICE_ROLES = ["vendor", "customer"]

/** Public sign-up can only ever produce a vendor or a customer. Admins are seeded. */
const safeRole = (role: unknown) =>
  SELF_SERVICE_ROLES.includes(role as string) ? (role as string) : "customer"

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client }),

  emailAndPassword: { enabled: true, minPasswordLength: 6 },

  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {},

  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "customer", input: true },
      isBlocked: { type: "boolean", defaultValue: false, input: false },
      businessName: { type: "string", required: false },
      subscriptionPlan: { type: "string", defaultValue: "free", input: false },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Email sign-up sends `role` in the body; Google sign-up sends it as OAuth additionalData.
          const oauth = await getOAuthState().catch(() => null)
          const requested =
            (oauth as { role?: string } | null)?.role ??
            (user as { role?: string }).role
          return { data: { ...user, role: safeRole(requested) } }
        },
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password =
          (ctx.body as { password?: string } | undefined)?.password ?? ""
        if (!PASSWORD_RULE.test(password)) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password needs at least 6 characters, one uppercase and one lowercase letter",
          })
        }
      }
      // Profile edits go through the Express API (name / image / business name only),
      // so this endpoint is closed to stop clients from editing role or plan fields.
      if (ctx.path === "/update-user") {
        throw new APIError("FORBIDDEN", {
          message: "Use the profile settings page to update your account",
        })
      }
    }),
  },

  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",
        // Keep tokens small. The role is never trusted from the token; Express reads it from the database.
        definePayload: ({ user }) => ({ email: user.email }),
      },
    }),
    nextCookies(),
  ],
})

export type Session = typeof auth.$Infer.Session
