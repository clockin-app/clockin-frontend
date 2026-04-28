import { useRef, useState, useCallback } from 'react'
import Webcam from 'react-webcam'
import { Camera, Upload, RotateCcw, Check, VideoOff } from 'lucide-react'

interface Props {
  onConfirm: (file: File) => void
  onCancel: () => void
}

const videoConstraints = {
  width: 480,
  height: 360,
  facingMode: 'user',
}

export default function PhotoCapture({ onConfirm, onCancel }: Props) {
  const webcamRef = useRef<Webcam>(null)
  const [mode, setMode] = useState<'webcam' | 'upload'>('webcam')
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [camError, setCamError] = useState(false)

  const capture = useCallback(() => {
    const img = webcamRef.current?.getScreenshot()
    if (!img) return
    setPreview(img)
    fetch(img)
      .then((r) => r.blob())
      .then((blob) => setFile(new File([blob], 'photo.jpg', { type: 'image/jpeg' })))
  }, [])

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result as string)
    reader.readAsDataURL(f)
  }

  const reset = () => { setPreview(null); setFile(null) }

  const switchMode = (m: 'webcam' | 'upload') => {
    setMode(m)
    setCamError(false)
    reset()
  }

  return (
    <div className="space-y-4">
      {!preview && (
        <div className="flex gap-2 justify-center">
          <button
            onClick={() => switchMode('webcam')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded text-sm border ${mode === 'webcam' ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-gray-50'}`}
          >
            <Camera size={14} /> Webcam
          </button>
          <button
            onClick={() => switchMode('upload')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded text-sm border ${mode === 'upload' ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-gray-50'}`}
          >
            <Upload size={14} /> Upload
          </button>
        </div>
      )}

      {!preview ? (
        mode === 'webcam' ? (
          <div className="flex flex-col items-center gap-3">
            {camError ? (
              <div className="flex flex-col items-center gap-2 py-8 text-gray-400">
                <VideoOff size={32} />
                <p className="text-sm">Camera not available or permission denied.</p>
                <button
                  onClick={() => switchMode('upload')}
                  className="text-sm text-blue-600 hover:underline"
                >
                  Use file upload instead
                </button>
              </div>
            ) : (
              <>
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  videoConstraints={videoConstraints}
                  onUserMediaError={() => setCamError(true)}
                  className="rounded-lg w-full max-w-sm bg-gray-100"
                />
                <button
                  onClick={capture}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                >
                  <Camera size={16} /> Capture
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-8 border-2 border-dashed rounded-lg">
            <Upload size={32} className="text-gray-400" />
            <p className="text-sm text-gray-400">Choose a photo from your device</p>
            <label className="cursor-pointer px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
              Choose Photo
              <input type="file" accept="image/*" capture="user" className="hidden" onChange={handleFile} />
            </label>
          </div>
        )
      ) : (
        <div className="flex flex-col items-center gap-3">
          <img src={preview} alt="Preview" className="rounded-lg w-full max-w-sm object-cover" />
          <div className="flex gap-2">
            <button
              onClick={reset}
              className="flex items-center gap-1 px-3 py-2 border rounded-lg hover:bg-gray-50 text-sm"
            >
              <RotateCcw size={14} /> Retake
            </button>
            <button
              onClick={() => file && onConfirm(file)}
              className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
            >
              <Check size={14} /> Confirm
            </button>
          </div>
        </div>
      )}

      <div className="flex justify-center">
        <button onClick={onCancel} className="text-sm text-gray-500 hover:underline">
          Cancel
        </button>
      </div>
    </div>
  )
}
