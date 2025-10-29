import { useState, useEffect } from 'react'
import { Youtube, Facebook, Instagram, CheckCircle2, Info } from 'lucide-react'
import Upload from './Upload'
import './SmmHome.css'

const SmmHome = () => {
  const [useYouTube, setUseYouTube] = useState(true)
  const [useFacebook, setUseFacebook] = useState(false)
  const [useInstagram, setUseInstagram] = useState(false)
  const [metaAuth, setMetaAuth] = useState(null)
  const [metaPages, setMetaPages] = useState([])
  const [selectedPage, setSelectedPage] = useState('')
  const [selectedInstagram, setSelectedInstagram] = useState('')

  useEffect(() => {
    // Check if we have stored Meta auth data
    const stored = localStorage.getItem('meta_auth')
    if (stored) {
      const auth = JSON.parse(stored)
      setMetaAuth(auth)
      setMetaPages(auth.pages || [])
      if (auth.instagram_accounts?.length > 0) {
        setSelectedInstagram(auth.instagram_accounts[0].instagram_id)
      }
    }
  }, [])

  const handleMetaLogin = () => {
    window.open('http://localhost:3001/api/auth/facebook/login', '_blank', 'width=600,height=600')
  }

  const handleMetaUpload = async (formData) => {
    if (!metaAuth) {
      alert('Please connect to Facebook/Instagram first')
      return
    }

    const results = []

    if (useFacebook && selectedPage) {
      const page = metaPages.find(p => p.id === selectedPage)
      if (page) {
        try {
          const response = await fetch('http://localhost:3001/api/upload/facebook', {
            method: 'POST',
            body: formData
          })
          const result = await response.json()
          results.push({ platform: 'Facebook', success: result.success, data: result })
        } catch (error) {
          results.push({ platform: 'Facebook', success: false, error: error.message })
        }
      }
    }

    if (useInstagram && selectedInstagram) {
      const igAccount = metaAuth.instagram_accounts?.find(acc => acc.instagram_id === selectedInstagram)
      if (igAccount) {
        try {
          const response = await fetch('http://localhost:3001/api/upload/instagram', {
            method: 'POST',
            body: formData
          })
          const result = await response.json()
          results.push({ platform: 'Instagram', success: result.success, data: result })
        } catch (error) {
          results.push({ platform: 'Instagram', success: false, error: error.message })
        }
      }
    }

    return results
  }

  return (
    <div className="smm-home">
      <div className="smm-header">
        <h1>Upload at one place</h1>
        <p>Create once. Publish to multiple platforms.</p>
      </div>

      <div className="platforms">
        <label className={`platform ${useYouTube ? 'active' : ''}`}>
          <input type="checkbox" checked={useYouTube} onChange={(e)=>setUseYouTube(e.target.checked)} />
          <Youtube size={18} /> YouTube
        </label>
        <label className={`platform ${useFacebook ? 'active' : ''}`}>
          <input type="checkbox" checked={useFacebook} onChange={(e)=>setUseFacebook(e.target.checked)} />
          <Facebook size={18} /> Facebook (coming soon)
        </label>
        <label className={`platform ${useInstagram ? 'active' : ''}`}>
          <input type="checkbox" checked={useInstagram} onChange={(e)=>setUseInstagram(e.target.checked)} />
          <Instagram size={18} /> Instagram (coming soon)
        </label>
      </div>

      {useFacebook || useInstagram ? (
        <div className="notice">
          <Info size={16} />
          <span>Facebook/Instagram uploads require account connection. Click "Connect" to authorize access to your pages and Instagram accounts.</span>
          <button className="connect-btn" onClick={handleMetaLogin}>Connect</button>
        </div>
      ) : null}

      {metaAuth && (useFacebook || useInstagram) && (
        <div className="meta-accounts">
          {useFacebook && (
            <div className="account-selector">
              <label>Select Facebook Page:</label>
              <select value={selectedPage} onChange={(e) => setSelectedPage(e.target.value)}>
                <option value="">Choose a page...</option>
                {metaPages.map(page => (
                  <option key={page.id} value={page.id}>{page.name}</option>
                ))}
              </select>
            </div>
          )}
          {useInstagram && metaAuth.instagram_accounts?.length > 0 && (
            <div className="account-selector">
              <label>Select Instagram Account:</label>
              <select value={selectedInstagram} onChange={(e) => setSelectedInstagram(e.target.value)}>
                {metaAuth.instagram_accounts.map(acc => (
                  <option key={acc.instagram_id} value={acc.instagram_id}>{acc.page_name}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {useYouTube && (
        <div className="section">
          <div className="section-title">
            <CheckCircle2 size={18} /> <h3>YouTube</h3>
          </div>
          <Upload onMetaUpload={handleMetaUpload} />
        </div>
      )}
    </div>
  )
}

export default SmmHome


