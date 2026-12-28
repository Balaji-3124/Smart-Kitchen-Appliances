"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Cropper, { type Area } from "react-easy-crop";
import { accountsApi } from "@/lib/api/accounts";
import { ApiError } from "@/lib/api/client";
import type { Profile } from "@/types/api";

type EditableProfile = Profile & {
  first_name?: string | null;
  last_name?: string | null;
};

type Props = {
  profile: Profile;
  onSaved: (profile: Profile) => void;
  onCancel: () => void;
  defaultAvatarUrl?: string;
};

const cleanName = (value: string) =>
  value.replace(/[^\p{L}\p{M} ]/gu, "");

function getInitialNames(profile: EditableProfile) {
  const fullName = profile.full_name?.trim() ?? "";
  const [first = "", ...rest] = fullName.split(/\s+/);
  const firstName = profile.first_name?.trim() ?? "";
  const lastName = profile.last_name?.trim() ?? "";

  if (firstName || lastName) {
    return {
      firstName: firstName || first,
      lastName: lastName || (
        firstName && fullName.startsWith(`${firstName} `)
          ? fullName.slice(firstName.length).trim()
          : rest.join(" ")
      ),
    };
  }

  return { firstName: first, lastName: rest.join(" ") };
}

export default function EditProfileForm({
  profile,
  onSaved,
  onCancel,
  defaultAvatarUrl,
}: Props) {
  const names = getInitialNames(profile);
  const [firstName, setFirstName] = useState(names.firstName);
  const [lastName, setLastName] = useState(names.lastName);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [source, setSource] = useState("");
  const [removePhoto, setRemovePhoto] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [saving, setSaving] = useState(false);
  const [cropping, setCropping] = useState(false);
  const [error, setError] = useState("");

  const fileInput = useRef<HTMLInputElement>(null);
  const cropDialog = useRef<HTMLDialogElement>(null);
  const cropTitleId = useId();

  const photoUrl = removePhoto
  ? defaultAvatarUrl || ""
  : preview || profile.profile_picture || defaultAvatarUrl || "";
  const initial = (firstName || profile.full_name || profile.email || "U")
    .charAt(0).toUpperCase();

  useEffect(() => {
    const dialog = cropDialog.current;
    if (!dialog) return;
    if (source && !dialog.open) dialog.showModal();
    if (!source && dialog.open) dialog.close();
  }, [source]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  useEffect(() => () => {
    if (source) URL.revokeObjectURL(source);
  }, [source]);

  function selectPhoto(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image.");
      return;
    }
    setError("");
    setZoom(1);
    setCrop({ x: 0, y: 0 });
    setCroppedAreaPixels(null);
    setSource(URL.createObjectURL(file));
  }

  function cancelCrop() {
    if (cropping) return;
    setSource("");
    setCroppedAreaPixels(null);
    setError("");
  }

  async function applyCrop() {
    if (!source || !croppedAreaPixels || cropping) return;
    setCropping(true);
    try {
      const img = new window.Image();
      img.src = source;
      await img.decode();

      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      const { x, y, width, height } = croppedAreaPixels;
      ctx.drawImage(img, x, y, width, height, 0, 0, 512, 512);

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", 0.9);
      });
      if (!blob) throw new Error("Crop failed");

      const file = new File([blob], "profile.jpg", { type: "image/jpeg" });
      setPhoto(file);
      setPreview(URL.createObjectURL(file));
      setRemovePhoto(false);
      setSource("");
      setError("");
    } catch {
      setError("Unable to crop this image. Please try again.");
    } finally {
      setCropping(false);
    }
  }

  function deletePhoto() {
    setPhoto(null);
    setPreview("");
    setSource("");
    setRemovePhoto(true);
    setError("");
    if (fileInput.current) fileInput.current.value = "";
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || source) return;
    if (!firstName.trim()) {
      setError("Please enter your first name.");
      return;
    }
    setError("");
    setSaving(true);
    if (phone && !/^[0-9]{10}$/.test(phone)) {
      setError("Enter exactly 10 digits for your phone number.");
      return;
    }
    const data = new FormData();
    data.set("first_name", firstName.trim());
    data.set("last_name", lastName.trim());
    data.set("phone", phone);
    if (photo) data.set("profile_picture", photo);
    if (removePhoto) data.set("remove_profile_picture", "true");
    try {
      const updated = await accountsApi.updateProfile(data);
      window.dispatchEvent(new Event("ska-auth-changed"));
      onSaved(updated);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  }

  const input =
    "mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm font-normal text-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
  const label = "block text-sm font-semibold text-foreground";

  return (
    <form onSubmit={submit} className="w-full space-y-6">
      <div className="flex flex-col items-center rounded-2xl border border-border bg-background px-4 py-6 text-center">
        <div className="relative">
          <div className="flex h-40 w-40 items-center justify-center overflow-hidden rounded-full border-4 border-surface bg-brand/10 text-5xl font-bold text-brand shadow-sm">
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt="Profile photo" className="h-full w-full object-cover" />
            ) : initial}
          </div>
          <button type="button" disabled={saving} aria-label="Choose profile photo"
            onClick={() => fileInput.current?.click()}
            className="absolute bottom-1 right-1 flex h-11 w-11 items-center justify-center rounded-full border-2 border-surface bg-brand text-white">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M8 6l2-3h4l2 3h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </button>
          <input ref={fileInput} type="file" accept="image/*" className="sr-only"
            aria-label="Select profile photo" disabled={saving}
            onChange={(e) => {
              selectPhoto(e.target.files?.[0]);
              e.target.value = "";
            }} />
        </div>
        <p className="mt-4 text-sm font-semibold text-foreground">Profile photo</p>
        <p className="mt-1 text-xs text-text-secondary">Choose a photo to crop and preview.</p>
        <button type="button" disabled={saving} onClick={deletePhoto}
          className="mt-3 text-sm font-semibold text-brand">
          Delete photo
        </button>
      </div>

      <dialog ref={cropDialog} aria-labelledby={cropTitleId}
        onCancel={(e) => {
          e.preventDefault();
          cancelCrop();
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-[360px] overflow-y-auto rounded-2xl border border-border bg-surface p-4 text-foreground shadow-xl backdrop:bg-black/50">
        <h2 id={cropTitleId} className="text-center text-xl font-bold">Crop profile photo</h2>
        <p className="mt-1 text-center text-xs text-text-secondary">Drag to move · Scroll to zoom</p>
        {source && (
          <div className="relative mx-auto mt-4 aspect-square w-full overflow-hidden rounded-xl bg-[#f3f1ed]">
            <Cropper image={source} crop={crop} zoom={zoom} minZoom={1} maxZoom={3}
              zoomWithScroll aspect={1} objectFit="cover" cropShape="round" showGrid
              onCropChange={setCrop} onZoomChange={setZoom}
              onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
              style={{
                containerStyle: { background: "#f3f1ed", cursor: "grab" },
                cropAreaStyle: {
                  border: "2px solid #E85629",
                  boxShadow: "0 0 0 9999em rgba(0, 0, 0, 0.12)",
                  color: "rgba(255, 255, 255, 0.8)",
                },
              }} />
          </div>
        )}
        {error && source && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <div className="mt-4 flex justify-end gap-3">
          <button type="button" disabled={cropping} onClick={cancelCrop}
            className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold">
            Cancel
          </button>
          <button type="button" disabled={!croppedAreaPixels || cropping} onClick={applyCrop}
            className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
            {cropping ? "Cropping..." : "Apply Crop"}
          </button>
        </div>
      </dialog>

      <div>
        <h2 className="text-lg font-bold text-foreground">Personal details</h2>
        <p className="mt-1 text-sm text-text-secondary">Update your name and contact number.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={label}>
          First name
          <input required autoComplete="given-name" value={firstName}
            onChange={(e) => setFirstName(cleanName(e.target.value))}
            placeholder="Enter first name" className={input} />
        </label>
        <label className={label}>
          Last name
          <input autoComplete="family-name" value={lastName}
            onChange={(e) => setLastName(cleanName(e.target.value))}
            placeholder="Enter last name" className={input} />
        </label>
      </div>
      <label className={label}>
        Email address
        <input type="email" value={profile.email ?? ""} disabled
          className={`${input} cursor-not-allowed bg-border/30 text-text-secondary`} />
        <span className="mt-1.5 block text-xs font-normal text-text-secondary">
          Email address cannot be changed.
        </span>
      </label>
      <label className={label}>
        Phone number
        <input type="tel" inputMode="numeric" autoComplete="tel" maxLength={15}
          value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
          placeholder="Enter your phone number" className={input} />
      </label>
      {error && !source && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <button type="button" disabled={saving} onClick={onCancel}
          className="rounded-xl border border-border px-5 py-3 text-sm font-semibold">
          Cancel
        </button>
        <button type="submit" disabled={saving || !!source}
          className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}