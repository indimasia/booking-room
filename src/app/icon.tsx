import { ImageResponse } from 'next/og';

// Route segment config
export const runtime = 'edge';

// Image metadata
export const size = {
    width: 32,
    height: 32,
};
export const contentType = 'image/png';

// Image generation
export default function Icon() {
    return new ImageResponse(
        (
            // ImageResponse JSX element
            <div
                style={{
                    fontSize: 24,
                    background: 'transparent',
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#10b981', // green-500
                }}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ width: '100%', height: '100%' }}
                >
                    <path d="M4 4h16v16H4z" />
                    <path d="M8 8v.01" />
                    <path d="M12 8v.01" />
                    <path d="M16 8v.01" />
                    <path d="M8 12v.01" />
                    <path d="M12 12v.01" />
                    <path d="M16 12v.01" />
                    <path d="M8 16v.01" />
                    <path d="M12 16v.01" />
                    <path d="M16 16v.01" />
                </svg>
            </div>
        ),
        // ImageResponse options
        {
            ...size,
        }
    );
}
