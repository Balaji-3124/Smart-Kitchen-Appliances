"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { accountsApi } from "@/lib/api/accounts";
import { ApiError } from "@/lib/api/client";
import type { Profile } from "@/types/api";
import EditProfileForm from "@/components/accounts/EditProfileForm";
import LogoutConfirm from "@/components/accounts/LogoutConfirm";

type IconName =
  | "user" | "mail" | "phone" | "heart" | "edit"
  | "lock" | "chevron" | "check" | "alert" | "home";

const paths: Record<IconName, ReactNode> = {
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  phone: <path d="M7 3h3l2 5-3 2a15 15 0 0 0 5 5l2-3 5 2v3c0 2-2 4-4 4C9 20 4 15 3 7c0-2 2-4 4-4Z" />,
  heart: <path d="M20.8 8.5c0 4.5-8.8 10.5-8.8 10.5S3.2 13 3.2 8.5a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z" />,
  edit: <path d="m4 20 4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11L4 20Z" />,
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
  check: <path d="m5 12 5 5L19 7" />,
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6m0 4h.01" />
    </>
  ),
  home: (
    <>
      <path d="m3 10 9-7 9 7" />
      <path d="M5 9v12h14V9M9 21v-8h6v8" />
    </>
  ),
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      {paths[name]}
    </svg>
  );
}

const panel = "rounded-2xl border border-border bg-surface shadow-sm";
const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";
const primary = `inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover ${focus}`;

function InfoRow({ icon, label, value }: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-4 py-5 first:pt-0 last:pb-0">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-background text-brand">
        <Icon name={icon} />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium text-text-secondary">{label}</dt>
        <dd className="mt-1 break-words text-sm font-semibold text-foreground sm:text-base">{value}</dd>
      </div>
    </div>
  );
}

function AccountLink({ href, icon, title, description }: {
  href: string;
  icon: IconName;
  title: string;
  description: string;
}) {
  return (
    <Link href={href}
      className={`group flex items-center gap-3 rounded-xl border border-border bg-white p-4 transition-colors hover:border-brand ${focus}`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
        <Icon name={icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        <span className="mt-1 block text-xs text-text-secondary">{description}</span>
      </span>
      <span className="text-text-secondary group-hover:text-brand"><Icon name="chevron" size={16} /></span>
    </Link>
  );
}

function SignOutSection() {
  return (
    <div className="profile-signout">
      <LogoutConfirm />
      <style jsx global>{`
        .profile-signout button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          text-align: center;
        }
        .profile-signout button::before {
          content: "";
          display: block;
          width: 20px;
          height: 20px;
          flex-shrink: 0;
          background-color: currentColor;
          mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M10 17l5-5-5-5M15 12H3M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6'/%3E%3C/svg%3E") center / contain no-repeat;
        }
        .profile-signout dialog button::before {
          content: none;
        }
      `}</style>
    </div>
  );
}

function Skeleton() {
  return (
    <div role="status" className="animate-pulse space-y-5">
      <span className="sr-only">Loading profile...</span>
      <div className={`${panel} h-48`} />
      <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
        <div className={`${panel} h-72`} />
        <div className={`${panel} h-64`} />
      </div>
    </div>
  );
}

function ProfileContent() {
  const router = useRouter();
  const params = useSearchParams();
  const editing = params.get("edit") === "true";
  const [profile, setProfile] = useState<Profile>();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let live = true;
    accountsApi.profile()
      .then((data) => {
        if (live) setProfile(data);
      })
      .catch((caught) => {
        if (live) setError(caught instanceof ApiError ? caught.message : "Unable to load profile.");
      });
    return () => { live = false; };
  }, []);

  const name = profile?.full_name?.trim() || profile?.email?.split("@")[0] || "My Account";

  return (
    <main className={`mx-auto min-h-[70vh] py-8 lg:py-12 ${
      editing ? "w-[calc(100%_-_2rem)] max-w-[800px]" : "max-w-6xl px-4 sm:px-6"
    }`}>
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-text-secondary">
        <Link href="/" className={`inline-flex items-center gap-2 rounded hover:text-brand ${focus}`}>
          <Icon name="home" size={16} /> Home
        </Link>
        <Icon name="chevron" size={14} />
        {editing ? (
          <>
            <Link href="/profile" className={`rounded hover:text-brand ${focus}`}>Profile</Link>
            <Icon name="chevron" size={14} />
            <span aria-current="page" className="font-medium text-foreground">Edit</span>
          </>
        ) : (
          <span aria-current="page" className="font-medium text-foreground">Profile</span>
        )}
      </nav>

      <header className="mb-7">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {editing ? "Edit Profile" : "My Account"}
        </h1>
        <p className="mt-2 text-sm text-text-secondary sm:text-base">
          {editing ? "Update your profile photo, name and phone number." : "Manage your personal information and account preferences."}
        </p>
      </header>

      {error && (
        <p role="alert" className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <Icon name="alert" /> {error}
        </p>
      )}
      {message && !editing && (
        <p role="status" className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <Icon name="check" /> {message}
        </p>
      )}
      {!profile && !error && <Skeleton />}

      {profile && (editing ? (
        <section className={`${panel} w-full overflow-hidden`}>
          <div className="h-1.5 bg-brand" />
          <div className="w-full p-4 sm:p-6">
            <EditProfileForm
              profile={profile}
              onSaved={(updated) => {
                setProfile(updated);
                setMessage("Your profile has been updated successfully.");
                router.replace("/profile");
              }}
              onCancel={() => router.replace("/profile")}
            />
          </div>
        </section>
      ) : (
        <>
          <section className={`${panel} overflow-hidden`}>
            <div className="h-1.5 bg-brand" />
            <div className="flex flex-col items-center gap-5 p-6 sm:flex-row sm:gap-6 sm:p-8">
              <div className="relative flex h-40 w-40 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-background bg-background text-brand">
                {profile.profile_picture ? (
                  <Image src={profile.profile_picture} alt="Profile picture" fill sizes="160px" className="object-cover" />
                ) : (
                  <span className="text-5xl font-bold">{name.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="min-w-0 text-center sm:text-left">
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand">Customer Account</p>
                <h2 className="break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{name}</h2>
                <p className="mt-2 break-all text-sm text-text-secondary">{profile.email}</p>
              </div>
              <Link href="/profile?edit=true" onClick={() => setMessage("")}
                className={`${primary} shrink-0 sm:ml-auto sm:self-end`}>
                <Icon name="edit" size={17} /> Edit Profile
              </Link>
            </div>
          </section>

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
            <div className="lg:hidden">
              <AccountLink href="/wishlist" icon="heart" title="My Wishlist" description="Your favourite appliances" />
            </div>
            <section className={`${panel} p-6 sm:p-8`}>
              <div className="mb-6 border-b border-border pb-5">
                <h2 className="text-xl font-bold text-foreground">Personal Information</h2>
                <p className="mt-1 text-sm text-text-secondary">Your account details and contact information.</p>
              </div>
              <dl className="divide-y divide-border">
                <InfoRow icon="user" label="Full name" value={name} />
                <InfoRow icon="mail" label="Email address" value={profile.email} />
                <InfoRow icon="phone" label="Phone number" value={profile.phone || "Not added"} />
              </dl>
            </section>
            <div className="space-y-4 lg:hidden">
              <AccountLink href="/change-password" icon="lock" title="Change Password" description="Update your account password" />
              <div className={`${panel} p-6`}><SignOutSection /></div>
            </div>
            <aside className={`${panel} hidden p-6 lg:block`}>
              <h2 className="text-xl font-bold text-foreground">Account Settings</h2>
              <p className="mt-1 text-sm text-text-secondary">Quick access to your account features.</p>
              <div className="mt-5 space-y-3">
                <AccountLink href="/wishlist" icon="heart" title="My Wishlist" description="Your favourite appliances" />
                <AccountLink href="/change-password" icon="lock" title="Change Password" description="Update your account password" />
              </div>
              <div className="mt-6 border-t border-border pt-5"><SignOutSection /></div>
            </aside>
          </div>
        </>
      ))}
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-6xl px-4 py-8 sm:px-6"><Skeleton /></main>}>
      <ProfileContent />
    </Suspense>
  );
}