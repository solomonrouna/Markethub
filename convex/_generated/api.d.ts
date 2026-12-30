/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as cart from "../cart.js";
import type * as catalog from "../catalog.js";
import type * as feed from "../feed.js";
import type * as following from "../following.js";
import type * as follows from "../follows.js";
import type * as health from "../health.js";
import type * as likes from "../likes.js";
import type * as notification from "../notification.js";
import type * as notify from "../notify.js";
import type * as orders from "../orders.js";
import type * as owner from "../owner.js";
import type * as pricing from "../pricing.js";
import type * as product from "../product.js";
import type * as profiles from "../profiles.js";
import type * as social from "../social.js";
import type * as stores from "../stores.js";
import type * as suggestion from "../suggestion.js";
import type * as users from "../users.js";
import type * as whatsapp from "../whatsapp.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  cart: typeof cart;
  catalog: typeof catalog;
  feed: typeof feed;
  following: typeof following;
  follows: typeof follows;
  health: typeof health;
  likes: typeof likes;
  notification: typeof notification;
  notify: typeof notify;
  orders: typeof orders;
  owner: typeof owner;
  pricing: typeof pricing;
  product: typeof product;
  profiles: typeof profiles;
  social: typeof social;
  stores: typeof stores;
  suggestion: typeof suggestion;
  users: typeof users;
  whatsapp: typeof whatsapp;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authPassword: import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  authEmail: import("@convex-dev/auth/components/email/_generated/component.js").ComponentApi<"authEmail">;
  resend: import("@convex-dev/resend/_generated/component.js").ComponentApi<"resend">;
};
