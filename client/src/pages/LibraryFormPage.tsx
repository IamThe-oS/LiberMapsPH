import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { LIBRARY_TYPES, OPERATING_DAYS, type LibraryImage, type LibraryType } from '../types/library';
import { LocationPickerMap } from '../components/LocationPickerMap';

export function LibraryFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [type, setType] = useState<LibraryType>('Public');
  const [location, setLocation] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [librarianAndStaff, setLibrarianAndStaff] = useState('');
  const [openTime, setOpenTime] = useState('08:00');
  const [closeTime, setCloseTime] = useState('17:00');
  const [operatingDays, setOperatingDays] = useState<string[]>([
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
  ]);
  const [amenitiesInput, setAmenitiesInput] = useState('');
  const [existingImages, setExistingImages] = useState<LibraryImage[]>([]);
  const [deleteImages, setDeleteImages] = useState<string[]>([]);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [files, setFiles] = useState<FileList | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.libraries
      .get(id)
      .then(({ library }) => {
        setName(library.name);
        setType(library.type);
        setLocation(library.location);
        setCity(library.city);
        setRegion(library.region);
        setDescription(library.description);
        setWebsite(library.website);
        setLibrarianAndStaff(library.librarianAndStaff);
        setOpenTime(library.openTime);
        setCloseTime(library.closeTime);
        setOperatingDays(library.operatingDays);
        setAmenitiesInput(library.amenities.join(', '));
        setExistingImages(library.images);
        setDeleteImages([]);
        const [lng, lat] = library.geometry.coordinates;
        setLongitude(lng);
        setLatitude(lat);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load library'));
  }, [id]);

  const toggleDay = (day: string) => {
    setOperatingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const toggleDeleteImage = (filename: string) => {
    setDeleteImages((prev) =>
      prev.includes(filename) ? prev.filter((f) => f !== filename) : [...prev, filename]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('type', type);
    formData.append('location', location.trim());
    formData.append('city', city.trim());
    formData.append('region', region.trim());
    formData.append('description', description.trim());
    formData.append('website', website.trim());
    formData.append('librarianAndStaff', librarianAndStaff.trim());
    formData.append('openTime', openTime);
    formData.append('closeTime', closeTime);
    formData.append('operatingDays', JSON.stringify(operatingDays));
    formData.append(
      'amenities',
      JSON.stringify(
        amenitiesInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    );

    if (latitude !== null && longitude !== null) {
      formData.append('latitude', String(latitude));
      formData.append('longitude', String(longitude));
    }

    if (isEdit && deleteImages.length > 0) {
      formData.append('deleteImages', JSON.stringify(deleteImages));
    }

    if (files) {
      Array.from(files).forEach((file) => formData.append('images', file));
    }

    try {
      if (isEdit && id) {
        await api.libraries.update(id, formData);
      } else {
        await api.libraries.create(formData);
      }
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save library');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="max-w-2xl mx-auto space-y-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-ink-2 hover:text-ink transition-colors"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          Back to map
        </Link>

        <div className="bg-surface border hairline rounded-2xl p-6 space-y-5">
          <div>
            <h1 className="text-xl font-semibold text-ink">
              {isEdit ? 'Edit library' : 'Add a library'}
            </h1>
            <p className="text-xs text-ink-2 mt-1">
              Address is automatically geocoded to map coordinates via OpenStreetMap Nominatim.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label htmlFor="lib-name" className="block text-xs text-ink-2">
                  Library name
                </label>
                <input
                  id="lib-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong text-ink focus:outline-none focus:border-accent"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="lib-type" className="block text-xs text-ink-2">
                  Type
                </label>
                <select
                  id="lib-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as LibraryType)}
                  className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong text-ink focus:outline-none focus:border-accent"
                >
                  {LIBRARY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="lib-location" className="block text-xs text-ink-2">
                Street address
              </label>
              <input
                id="lib-location"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="T.M. Kalaw St, Ermita, Manila"
                className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong text-ink focus:outline-none focus:border-accent"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="lib-city" className="block text-xs text-ink-2">
                  City
                </label>
                <input
                  id="lib-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="lib-region" className="block text-xs text-ink-2">
                  Region
                </label>
                <input
                  id="lib-region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="NCR"
                  className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong text-ink focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-2">
                  Pin exact location on map (optional — overrides auto-geocoding)
                </span>
                {latitude !== null && longitude !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setLatitude(null);
                      setLongitude(null);
                    }}
                    className="text-ink-3 hover:text-ink transition-colors"
                  >
                    Clear pin
                  </button>
                )}
              </div>
              <LocationPickerMap
                latitude={latitude}
                longitude={longitude}
                onChange={(lat, lng) => {
                  setLatitude(lat);
                  setLongitude(lng);
                }}
              />
              <p className="text-[11px] font-mono tabular-nums text-ink-3">
                {latitude !== null && longitude !== null
                  ? `Selected: ${latitude.toFixed(5)}° N, ${longitude.toFixed(5)}° E`
                  : 'No pin set — coordinates will be geocoded from the address.'}
              </p>
            </div>

            <div className="space-y-1">
              <label htmlFor="lib-desc" className="block text-xs text-ink-2">
                Description
              </label>
              <textarea
                id="lib-desc"
                required
                minLength={10}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 rounded-lg bg-surface border hairline-strong text-ink focus:outline-none focus:border-accent"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="lib-open" className="block text-xs text-ink-2">
                  Opens (PST)
                </label>
                <input
                  id="lib-open"
                  type="time"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong font-mono text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="lib-close" className="block text-xs text-ink-2">
                  Closes (PST)
                </label>
                <input
                  id="lib-close"
                  type="time"
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong font-mono text-ink focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs text-ink-2">Operating days</span>
              <div className="flex flex-wrap gap-1.5">
                {OPERATING_DAYS.map((day) => {
                  const active = operatingDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className="px-2.5 h-8 rounded-md text-xs font-medium border transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--raised)',
                        borderColor: active ? 'var(--accent)' : 'var(--border)',
                        color: active ? 'var(--accent)' : 'var(--ink-2)',
                      }}
                    >
                      {day.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="lib-staff" className="block text-xs text-ink-2">
                  Librarians & staff
                </label>
                <input
                  id="lib-staff"
                  value={librarianAndStaff}
                  onChange={(e) => setLibrarianAndStaff(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="lib-website" className="block text-xs text-ink-2">
                  Website (optional)
                </label>
                <input
                  id="lib-website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://"
                  className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong text-ink focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="lib-amenities" className="block text-xs text-ink-2">
                Amenities (comma-separated)
              </label>
              <input
                id="lib-amenities"
                value={amenitiesInput}
                onChange={(e) => setAmenitiesInput(e.target.value)}
                placeholder="Wi-Fi, Air-conditioned, Free entry, Power outlets"
                className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong text-ink focus:outline-none focus:border-accent"
              />
            </div>

            {isEdit && existingImages.length > 0 && (
              <div className="space-y-1.5">
                <span className="block text-xs text-ink-2">
                  Current photos ({existingImages.length - deleteImages.length} kept)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {existingImages.map((img) => {
                    const marked = deleteImages.includes(img.filename);
                    return (
                      <div
                        key={img.filename}
                        className="relative rounded-lg overflow-hidden border hairline bg-raised"
                      >
                        <img
                          src={img.thumbnail || img.url}
                          alt=""
                          className={`w-full h-24 object-cover transition-opacity ${
                            marked ? 'opacity-30 grayscale' : 'opacity-100'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => toggleDeleteImage(img.filename)}
                          className="absolute bottom-1.5 right-1.5 h-6 px-2 rounded-md border hairline bg-surface/95 text-[11px] font-medium flex items-center gap-1 transition-colors"
                          style={{ color: marked ? 'var(--ink)' : 'var(--closed)' }}
                        >
                          {marked ? (
                            <>
                              <RotateCcw size={11} strokeWidth={1.75} />
                              Undo
                            </>
                          ) : (
                            <>
                              <Trash2 size={11} strokeWidth={1.75} />
                              Remove
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label htmlFor="lib-images" className="block text-xs text-ink-2">
                {isEdit ? 'Add more photos' : 'Photos'} (JPEG, PNG, WebP — max 5 MB)
              </label>
              <input
                id="lib-images"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => setFiles(e.target.files)}
                className="w-full text-xs text-ink-2 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-raised file:text-ink file:text-xs file:font-medium"
              />
            </div>

            {error && <p className="text-xs text-closed">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <Link
                to="/"
                className="h-9 px-4 rounded-lg bg-raised border hairline text-xs font-medium text-ink flex items-center"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="h-9 px-4 rounded-lg bg-accent text-accent-fg text-xs font-medium hover:bg-accent-hover disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Create library'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
