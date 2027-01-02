# OFFSCRIPT

An online store for statement beanies, with customer accounts, Paystack checkout and an admin dashboard.

## Features

- **Storefront:** animated home page, product pages, cart and wishlist.
- **Stock:** each paid order lowers the quantity set in the dashboard. Customers see it at 10 or fewer, then "Sold out".
- **Accounts:** customers sign up and log in. Only logged-in customers can pay.
- **Checkout:** payment on Paystack's hosted page. The server sets the total and confirms each payment with Paystack.
- **Dashboard:** sales overview, products, orders and contact messages at `/admin`.
- **Dark mode:** follows the visitor's device until they pick light or dark themselves.

## Built with

| Area      | Tool                                                                                                                   |
| --------- | ---------------------------------------------------------------------------------------------------------------------- |
| Framework | [Next.js 16](https://nextjs.org) and React 19                                                                          |
| Styling   | [Tailwind CSS 4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com)                                          |
| Icons     | [Lucide](https://lucide.dev)                                                                                           |
| Animation | [Motion](https://motion.dev), [Fancy Components](https://www.fancycomponents.dev), [React Bits](https://reactbits.dev) |
| Database  | [MongoDB Atlas](https://www.mongodb.com/atlas)                                                                         |
| Login     | [Better Auth](https://www.better-auth.com)                                                                             |
| Payments  | [Paystack](https://paystack.com)                                                                                       |
| Images    | [Cloudinary](https://cloudinary.com)                                                                                   |

## Getting started

You need [Bun](https://bun.sh), [Node.js](https://nodejs.org) 22.18 or later, and accounts with MongoDB Atlas, Paystack and Cloudinary.

1. Install the packages:

   ```bash
   bun install
   ```

2. Create your settings file, then fill it in using the [table below](#environment-variables):

   ```bash
   cp .env.example .env.local
   ```

3. Start the site and open <http://localhost:3000>:

   ```bash
   bun run dev
   ```

4. Sign up on the site, then make that account an admin:

   ```bash
   bun run make-admin you@example.com
   ```

5. Upload the starter product photos to Cloudinary. This also saves the starter products to the database:

   ```bash
   bun run images-to-cloudinary
   ```

The dashboard is at <http://localhost:3000/admin>.

## Environment variables

| Variable                 | Required | What it is                                                                      |
| ------------------------ | -------- | ------------------------------------------------------------------------------- |
| `MONGODB_URI`            | Yes      | Connection string from MongoDB Atlas                                            |
| `MONGODB_DB`             | No       | Database name. Defaults to `offscript`                                          |
| `BETTER_AUTH_SECRET`     | Yes      | Random text that signs login sessions. Create it with `openssl rand -base64 32` |
| `BETTER_AUTH_URL`        | Yes      | Address of the site, such as `http://localhost:3000`                            |
| `PAYSTACK_SECRET_KEY`    | Yes      | Starts with `sk_test_` for testing and `sk_live_` for real payments             |
| `CLOUDINARY_CLOUD_NAME`  | Yes      | Cloud name from Cloudinary                                                      |
| `CLOUDINARY_API_KEY`     | Yes      | API key from Cloudinary                                                         |
| `CLOUDINARY_API_SECRET`  | Yes      | API secret from Cloudinary                                                      |
| `CLOUDINARY_ROOT_FOLDER` | No       | Cloudinary folder for photos. Defaults to `offscript`                           |

Git ignores `.env.local`. Never commit it or share its values. Restart the site after changing it.

## Commands

| Command                        | What it does                                                      |
| ------------------------------ | ----------------------------------------------------------------- |
| `bun run dev`                  | Starts the site for development                                   |
| `bun run build`                | Builds the site for production                                    |
| `bun run start`                | Runs the production build                                         |
| `bun run lint`                 | Checks the code for problems                                      |
| `bun run make-admin <email>`   | Gives an account dashboard access. Add `--remove` to take it away |
| `bun run images-to-cloudinary` | Moves starter product photos to Cloudinary. Safe to run again     |

## Project structure

```text
app/
  admin/      Dashboard pages and their server actions
  api/        Login endpoints and the Paystack webhook
  checkout/   Checkout, payment and receipt
  products/   Product pages
components/
  admin/      Dashboard interface
  store/      Storefront interface
  ui/         shadcn/ui components
  fancy/      Animations from Fancy Components
  *.tsx       Animations from React Bits
lib/          Database, login, orders, payments and images
public/       Photos and cutouts that ship with the site
scripts/      Commands for admins and image uploads
```

## Going live

1. Add every environment variable to your host **before** building. Set `BETTER_AUTH_URL` to your real address and use your live Paystack key.
2. In MongoDB Atlas, allow your host to connect under **Network Access**.
3. In Paystack, set the webhook URL to `https://your-domain.com/api/paystack/webhook`. It records payments even if a customer closes the page early.
4. Check that your Paystack account accepts naira. Prices are charged in NGN, set by `CURRENCY` in `lib/orders.ts` and shown by `formatPrice` in `lib/products.ts`.
5. Replace the placeholder figures ("500+" customers and "100%" handcrafted) in `components/store/hero.tsx`.

## Not included yet

- Delivery address at checkout
- Order shipping status
- Password reset and email confirmation
