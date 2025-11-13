'use client';
import { useState, DragEvent } from 'react';
import { Button } from './ui/button';
import { useToast } from './ui/use-toast';
import { FaVideo } from 'react-icons/fa';

interface UploadVideoFormProps {
    setGPTLoader: React.Dispatch<React.SetStateAction<boolean>>;
    setSummary: React.Dispatch<React.SetStateAction<string>>;
    setVideoUrl: React.Dispatch<React.SetStateAction<string>>;
}

const CLOUDINARY_UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

if (!CLOUDINARY_UPLOAD_PRESET || !CLOUDINARY_CLOUD_NAME) {
    throw new Error('Cloudinary environment variables are missing!');
}

const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/video/upload`;

const UploadVideoForm = ({ setGPTLoader, setSummary, setVideoUrl }: UploadVideoFormProps) => {
    const { toast } = useToast();
    const [file, setFile] = useState<File | null>(null);
    const [videoUploaded, setVideoUploaded] = useState(false);
    const [uploadedUrl, setUploadedUrl] = useState<string>('');
    const [dragOver, setDragOver] = useState(false);

    const handleFile = (selectedFile: File) => {
        setFile(selectedFile);
        setVideoUploaded(false);
        setUploadedUrl('');
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragOver(true);
    };

    const handleDragLeave = () => setDragOver(false);

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    };

    // Upload video to Cloudinary
    const handleUpload = async () => {
        if (!file) return toast({ title: 'Please select a video file!' });

        setGPTLoader(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

            const res = await fetch(CLOUDINARY_URL, { method: 'POST', body: formData });
            const data = await res.json();

            if (!data.secure_url) throw new Error('Upload failed');
            setUploadedUrl(data.secure_url);  // Save uploaded Cloudinary URL
            setVideoUrl(data.secure_url);
            setVideoUploaded(true);
            toast({ title: 'Video uploaded successfully!' });
        } catch (err) {
            console.error(err);
            toast({ title: 'Error uploading video!' });
        } finally {
            setGPTLoader(false);
        }
    };

    // Generate summary using Cloudinary uploaded URL
    const handleGenerateSummary = async () => {
        if (!videoUploaded || !uploadedUrl) return toast({ title: 'Upload video first!' });

        setGPTLoader(true);
        try {
            const summaryRes = await fetch('http://localhost:8000/process_summary', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ video_url: uploadedUrl }),
            });

            const summaryData = await summaryRes.json();
            if (summaryData.response) setSummary(summaryData.response);
            else toast({ title: 'Failed to generate summary' });
        } catch (err) {
            console.error(err);
            toast({ title: 'Error generating summary' });
        } finally {
            setGPTLoader(false);
        }
    };

    return (
        <div className="flex flex-col gap-4">
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => document.getElementById('hidden-file-input')?.click()}
                className={`flex h-48 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 text-center transition-colors
                    ${dragOver ? 'border-blue-500 bg-blue-50 text-black' : 'border-gray-400 bg-gray-800 text-gray-200'}`}
            >
                <FaVideo size={50} className="mb-2 text-gray-400" />
                {file ? (
                    <span className="truncate font-semibold">{file.name}</span>
                ) : (
                    <span className="font-semibold">Click or Drag & Drop Video Here</span>
                )}
            </div>

            <input
                id="hidden-file-input"
                type="file"
                accept="video/*"
                className="hidden"
                onChange={handleFileChange}
            />

            <Button
                onClick={handleUpload}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6"
                disabled={!file || videoUploaded}
            >
                Upload Video
            </Button>

            <Button
                onClick={handleGenerateSummary}
                className={`px-6 text-white ${videoUploaded ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-500 cursor-not-allowed'}`}
                disabled={!videoUploaded}
            >
                Generate Summary
            </Button>
        </div>
    );
};

export default UploadVideoForm;
