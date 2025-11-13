'use client';
import { useState } from 'react';
import UploadVideoForm from '@/components/UploadVideoForm';
import GPTLoader from '@/components/GPTloader';
import SummaryPopover from '@/components/SummaryPopover';

const UploadPage = () => {
    const [gptLoader, setGPTLoader] = useState(false);
    const [summary, setSummary] = useState<string>('');
    const [videoUrl, setVideoUrl] = useState<string>('');

    return (
        <section className="flex flex-col gap-10 text-white p-6">
            <h1 className="text-3xl font-bold">Upload Video & Generate Summary</h1>

            {/* Upload Form Component */}
            <UploadVideoForm
                setGPTLoader={setGPTLoader}
                setSummary={setSummary}
                setVideoUrl={setVideoUrl}
            />

            {/* Show summary if available */}
            {summary && <SummaryPopover summaryText={summary} />}

            {/* Loader */}
            {gptLoader && <GPTLoader />}
        </section>
    );
};

export default UploadPage;
