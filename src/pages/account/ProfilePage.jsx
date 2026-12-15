import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useUpdateProfile } from '../../hooks/useStoreData';
import { setUser } from '../../store/authReducer';

const inputClass = 'w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700';

export default function ProfilePage() {
  const { user, profile } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const updateProfile = useUpdateProfile();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [message, setMessage] = useState('');

  function submit(event) {
    event.preventDefault();
    setMessage('');
    const formElement = event.currentTarget;
    updateProfile.mutate(
      { userId: user.id, fullName, avatarFile, currentAvatarUrl: profile?.avatar_url },
      {
        onSuccess: (updatedProfile) => {
          dispatch(setUser(user, updatedProfile));
          setAvatarFile(null);
          formElement.reset();
          setFullName(updatedProfile.full_name ?? '');
          setMessage('Profile updated.');
        },
      }
    );
  }

  return (
    <section className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white p-5 md:p-7">
      <h1 className="mb-6 text-2xl font-semibold">Your profile</h1>
      <form onSubmit={submit} className="space-y-5">
        <label className="block text-sm font-medium">Full name
          <input required maxLength={120} value={fullName} onChange={(event) => setFullName(event.target.value)} className={`${inputClass} mt-1`} />
        </label>
        <div className="space-y-2">
          <p className="text-sm font-medium">Avatar</p>
          <div className="flex flex-wrap items-center gap-4 rounded-lg border border-dashed border-slate-300 p-4">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Your current avatar" className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <div aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-500">
                No avatar
              </div>
            )}
            <div className="space-y-2">
              <input
                id="avatar"
                type="file"
                accept="image/*"
                aria-describedby="avatar-help"
                onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
                className="peer sr-only"
              />
              <label
                htmlFor="avatar"
                className="inline-flex cursor-pointer rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-700"
              >
                Choose image
              </label>
              <p className="text-sm text-slate-600">{avatarFile?.name ?? 'No new image selected'}</p>
              <p id="avatar-help" className="text-xs text-slate-500">Image only, up to 5 MB.</p>
            </div>
          </div>
        </div>
        {updateProfile.isError && <p role="alert" className="text-sm text-red-700">{updateProfile.error.message}</p>}
        {message && <p role="status" className="text-sm text-green-700">{message}</p>}
        <button type="submit" disabled={updateProfile.isPending} className="rounded bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60">
          {updateProfile.isPending ? 'Saving...' : 'Save profile'}
        </button>
      </form>
    </section>
  );
}
