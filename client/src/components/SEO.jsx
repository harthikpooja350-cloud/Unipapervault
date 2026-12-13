import React from 'react';

export default function SEO({
    title = 'UniPaper Vault | University Question Papers',
    description = 'Get free access to university question papers, notes, and study materials for BCU, VTU, and Bengaluru North University.',
    keywords = 'university question papers, bcu question papers, bengaluru city university, bengaluru north university, bnu, visvesvaraya technological university, vtu, engineering papers, previous year papers, question bank',
    name = 'UniPaper Vault',
    type = 'website'
}) {
    return (
        <>
            <title>{title}</title>
            <meta name="description" content={description} />
            <meta name="keywords" content={keywords} />

            {/* Open Graph / Facebook */}
            <meta property="og:type" content={type} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />

            {/* Twitter */}
            <meta name="twitter:creator" content={name} />
            <meta name="twitter:card" content={type} />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "WebSite",
                        "name": "UniPaper Vault",
                        "url": "http://localhost:5174",
                        "description": "University Question Papers Archive",
                        "potentialAction": {
                            "@type": "SearchAction",
                            "target": "http://localhost:5174/?search={search_term_string}",
                            "query-input": "required name=search_term_string"
                        }
                    })
                }}
            />
        </>
    );
}
