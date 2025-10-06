import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, FileText, File, Book, Download, X } from 'lucide-react';

const booksPapersData = [
  {
    icon: <BookOpen className="w-7 h-7 text-blue-400" />, 
    title: 'Textbooks',
    items: [
      'All major HSC/SSC textbooks',
      'PDF download',
      'Board-wise collections',
      'Latest editions'
    ],
    button: { text: 'View Books', color: 'bg-blue-500', link: '#' }
  },
  {
    icon: <FileText className="w-7 h-7 text-blue-400" />, 
    title: 'Past Papers',
    items: [
      'Board exam questions',
      'Year-wise papers',
      'Marking schemes',
      'PDF download'
    ],
    button: { text: 'View Papers', color: 'bg-blue-500', link: '#' }
  },
  {
    icon: <File className="w-7 h-7 text-blue-400" />, 
    title: 'Notes & Guides',
    items: [
      'Concise notes',
      'Formula sheets',
      'Quick revision guides',
      'Subject-wise summaries'
    ],
    button: { text: 'View Notes', color: 'bg-blue-500', link: '#' }
  },
  {
    icon: <Download className="w-7 h-7 text-blue-400" />, 
    title: 'Other Resources',
    items: [
      'Model answers',
      'Sample MCQs',
      'Syllabus PDFs',
      'More coming soon'
    ],
    button: { text: 'Explore', color: 'bg-blue-500', link: '#' }
  },
];

export default function BooksPapers() {
  const [showPopup, setShowPopup] = useState(true);

  return (
    <div className="p-4 sm:p-8 relative min-h-screen">
      {/* Modern Glassy Popup */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="relative bg-white/20 border border-white/30 rounded-2xl shadow-xl p-8 flex flex-col items-center justify-center" style={{backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)'}}>
            <button
              className="absolute top-3 right-3 text-white/80 hover:text-white/100 bg-black/20 rounded-full p-1 transition"
              onClick={() => setShowPopup(false)}
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-2xl font-bold text-white mb-2">🚧 Under Development</div>
            <div className="text-white/90 text-center text-base mb-1">This is under development</div>
          </div>
        </div>
      )}
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-white">Books & Papers</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {booksPapersData.map((section, idx) => (
            <Card key={idx} className="bg-card border-border">
              <CardHeader className="flex flex-row items-center gap-3 pb-2">
                {section.icon}
                <CardTitle className="text-lg text-white">{section.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="mb-4 text-white/90 text-sm list-disc list-inside pl-2">
                  {section.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
                <a href={section.button.link}>
                  <button className={`w-full py-2 rounded-lg text-white font-semibold ${section.button.color} hover:bg-blue-600 transition`}>
                    {section.button.text}
                  </button>
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
} 