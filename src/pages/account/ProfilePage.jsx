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
        {profile?.avatar_url && <img src={profile.avatar_url} alt="Your avatar" className="h-24 w-24 rounded-full object-cover" />}
        <label className="block text-sm font-medium">Full name
          <input required maxLength={120} value={fullName} onChange={(event) => setFullName(event.target.value)} className={`${inputClass} mt-1`} />
        </label>
        <div>
          <label htmlFor="avatar" className="mb-1 block text-sm font-medium">Avatar</label>
          <input id="avatar" type="file" accept="image/*" onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)} className="block w-full text-sm" />
          <p className="mt-1 text-xs text-slate-500">Image only, up to 5 MB.</p>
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
