import { useEffect, useMemo, useRef, useState } from 'react'
import { UploadCloud, Film, Hash, Globe, Lock, Users, Loader2, Image as ImageIcon, CalendarClock } from 'lucide-react'
import youtubeApi from '../services/youtubeApi'
import authService from '../services/authService'
import './Upload.css'

const CHUNK_SIZE = 8 * 1024 * 1024 // 8MB per chunk

const Upload = ({ onMetaUpload }) => {
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [privacy, setPrivacy] = useState('private')
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [categoryId, setCategoryId] = useState('22') // People & Blogs default
  const [defaultLanguage, setDefaultLanguage] = useState('')
  const [madeForKids, setMadeForKids] = useState(false)
  const [recordingDate, setRecordingDate] = useState('')
  const [schedule, setSchedule] = useState(false)
  const [publishAt, setPublishAt] = useState('')
  const [thumbFile, setThumbFile] = useState(null)
  const [asShort, setAsShort] = useState(false)
  const [videoInfo, setVideoInfo] = useState({ duration: 0, width: 0, height: 0 })

  const canSubmit = useMemo(() => !!file && title.trim().length > 0 && !uploading, [file, title, uploading])
  const abortRef = useRef(null)

  useEffect(() => { setError(''); setSuccess(null) }, [file])

  const extractVideoInfo = async (f) => {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(f)
      const video = document.createElement('video')
      video.preload = 'metadata'
      video.onloadedmetadata = () => {
        const info = { duration: video.duration || 0, width: video.videoWidth || 0, height: video.videoHeight || 0 }
        URL.revokeObjectURL(url)
        resolve(info)
      }
      video.src = url
    })
  }

  const onFileChange = async (e) => {
    const f = e.target.files?.[0]
    setFile(f || null)
    if (f && !title) setTitle(f.name.replace(/\.[^.]+$/, ''))
    if (f) {
      const info = await extractVideoInfo(f)
      setVideoInfo(info)
    } else {
      setVideoInfo({ duration: 0, width: 0, height: 0 })
    }
  }

  const onDragEnter = (e) => {
    e.preventDefault(); e.stopPropagation();
    setIsDragging(true)
  }

  const onDragOver = (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!isDragging) setIsDragging(true)
  }

  const onDragLeave = (e) => {
    e.preventDefault(); e.stopPropagation();
    // Avoid flicker when moving between children
    if (e.currentTarget.contains(e.relatedTarget)) return
    setIsDragging(false)
  }

  const onDrop = async (e) => {
    e.preventDefault(); e.stopPropagation();
    setIsDragging(false)
    const dt = e.dataTransfer
    if (!dt || !dt.files || dt.files.length === 0) return
    const f = dt.files[0]
    setFile(f)
    if (f && !title) setTitle(f.name.replace(/\.[^.]+$/, ''))
    if (f) {
      const info = await extractVideoInfo(f)
      setVideoInfo(info)
    }
  }

  const handleUpload = async () => {
    try {
      if (!authService.isAuthenticated()) {
        window.location.href = authService.getAuthUrl()
        return
      }
      if (!file) return
      setUploading(true)
      setError('')
      setProgress(0)

      const metadata = {
        snippet: {
          title: title.trim(),
          description: description.trim(),
          tags: tags.split(',').map(t => t.trim()).filter(Boolean),
          categoryId,
          ...(defaultLanguage ? { defaultLanguage } : {})
        },
        status: { privacyStatus: privacy, selfDeclaredMadeForKids: madeForKids, ...(schedule && publishAt ? { publishAt: new Date(publishAt).toISOString() } : {}) }
      }
      if (asShort) {
        // Add #Shorts tag to help discovery (not strictly required by API)
        if (!metadata.snippet.tags.includes('Shorts')) metadata.snippet.tags.push('Shorts')
        if (!/#Shorts/i.test(metadata.snippet.title)) metadata.snippet.title = `${metadata.snippet.title} #Shorts`
      }
      if (recordingDate) {
        metadata.recordingDetails = { recordingDate: new Date(recordingDate).toISOString() }
      }

      // Start session
      const sessionUrl = await youtubeApi.startResumableUpload(metadata, file)

      // Upload in chunks
      let start = 0
      while (start < file.size) {
        const endExclusive = Math.min(start + CHUNK_SIZE, file.size)
        const result = await youtubeApi.uploadToLocation(sessionUrl, file, start, endExclusive)
        const uploaded = endExclusive
        setProgress(Math.floor((uploaded / file.size) * 100))

        if (result.incomplete) {
          start = result.nextStart
          continue
        }
        // Completed
        setSuccess(result.data)
        setProgress(100)
        break
      }
      // Upload thumbnail if provided
      if (thumbFile && success?.id) {
        try { await youtubeApi.setThumbnail(success.id, thumbFile) } catch (e) { console.warn('Thumbnail upload failed', e) }
      }

      // Upload to Meta platforms if enabled
      if (onMetaUpload) {
        const formData = new FormData()
        formData.append('video', file)
        formData.append('title', title.trim())
        formData.append('description', description.trim())
        formData.append('caption', `${title.trim()}\n\n${description.trim()}`)
        
        const metaResults = await onMetaUpload(formData)
        console.log('Meta upload results:', metaResults)
      }
    } catch (e) {
      setError(e.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="upload-page">
      <div className="upload-header">
        <h1>Upload Video</h1>
        <p>Choose a file, add details, and upload to your channel</p>
      </div>

      <div className="upload-grid">
        <div className="upload-card">
          <label 
            className={`file-drop ${isDragging ? 'drag-active' : ''}`} 
            htmlFor="video-file"
            onDragEnter={onDragEnter}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
          >
            <UploadCloud size={28} />
            <div className="file-drop-text">
              <strong>Click to select</strong> or drag & drop
              <span>MP4, MOV, WebM • Any size</span>
            </div>
            <input id="video-file" type="file" accept="video/*" onChange={onFileChange} />
          </label>
          {file && (
            <div className="file-info">
              <p><strong>Selected:</strong> {file.name} ({Math.ceil(file.size / (1024*1024))} MB)</p>
            </div>
          )}
        </div>

        <div className="upload-card">
          <div className="form-row">
            <label><Film size={16} /> Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a title" />
          </div>
          <div className="form-row">
            <label>Description</label>
            <textarea rows={5} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Tell viewers about your video" />
          </div>
          <div className="form-row">
            <label><Hash size={16} /> Tags (comma separated)</label>
            <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g. travel, vlogs, tips" />
          </div>
          <div className="form-row grid-2">
            <div>
              <label>Category</label>
              <select value={categoryId} onChange={(e)=>setCategoryId(e.target.value)}>
                <option value="1">Film & Animation</option>
                <option value="2">Autos & Vehicles</option>
                <option value="10">Music</option>
                <option value="15">Pets & Animals</option>
                <option value="17">Sports</option>
                <option value="19">Travel & Events</option>
                <option value="20">Gaming</option>
                <option value="22">People & Blogs</option>
                <option value="23">Comedy</option>
                <option value="24">Entertainment</option>
                <option value="25">News & Politics</option>
                <option value="26">Howto & Style</option>
                <option value="27">Education</option>
                <option value="28">Science & Technology</option>
              </select>
            </div>
            <div>
              <label>Default language (ISO code, e.g. en, hi)</label>
              <input value={defaultLanguage} onChange={(e)=>setDefaultLanguage(e.target.value)} placeholder="en" />
            </div>
          </div>
          <div className="form-row">
            <label className="checkbox-row">
              <input type="checkbox" checked={asShort} onChange={(e)=>setAsShort(e.target.checked)} />
              Upload as YouTube Short (vertical ≤ 60s)
            </label>
            {file && (
              <small className={`video-hint ${asShort ? ((videoInfo.height>videoInfo.width && videoInfo.duration<=60)?'ok':'warn'):'note'}`}>
                Detected: {Math.round(videoInfo.duration)}s · {videoInfo.width}×{videoInfo.height} {videoInfo.height>videoInfo.width ? '(vertical)' : '(not vertical)'}
              </small>
            )}
          </div>
          <div className="form-row">
            <label className="checkbox-row">
              <input type="checkbox" checked={madeForKids} onChange={(e)=>setMadeForKids(e.target.checked)} />
              Made for kids
            </label>
          </div>
          <div className="form-row grid-2">
            <div>
              <label><CalendarClock size={16} /> Recording date</label>
              <input type="date" value={recordingDate} onChange={(e)=>setRecordingDate(e.target.value)} />
            </div>
            <div>
              <label className="checkbox-row">
                <input type="checkbox" checked={schedule} onChange={(e)=>setSchedule(e.target.checked)} />
                Schedule publish (private only)
              </label>
              {schedule && (
                <input type="datetime-local" value={publishAt} onChange={(e)=>setPublishAt(e.target.value)} />
              )}
            </div>
          </div>
          <div className="form-row">
            <label><ImageIcon size={16} /> Custom thumbnail</label>
            <input type="file" accept="image/*" onChange={(e)=>setThumbFile(e.target.files?.[0]||null)} />
          </div>
          <div className="form-row">
            <label>Visibility</label>
            <div className="radio-row">
              <label className={`radio ${privacy === 'public' ? 'active' : ''}`}>
                <input type="radio" name="privacy" value="public" checked={privacy==='public'} onChange={() => setPrivacy('public')} />
                <Globe size={16} /> Public
              </label>
              <label className={`radio ${privacy === 'unlisted' ? 'active' : ''}`}>
                <input type="radio" name="privacy" value="unlisted" checked={privacy==='unlisted'} onChange={() => setPrivacy('unlisted')} />
                <Users size={16} /> Unlisted
              </label>
              <label className={`radio ${privacy === 'private' ? 'active' : ''}`}>
                <input type="radio" name="privacy" value="private" checked={privacy==='private'} onChange={() => setPrivacy('private')} />
                <Lock size={16} /> Private
              </label>
            </div>
          </div>

          <div className="actions">
            <button className="primary" disabled={!canSubmit} onClick={handleUpload}>
              {uploading ? (<><Loader2 className="spin" size={16} /> Uploading {progress}%</>) : 'Upload'}
            </button>
          </div>

          {error && <div className="error-box">{error}</div>}
          {success && (
            <div className="success-box">
              <p>Upload complete!</p>
              <p>Video ID: {success.id}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Upload


