"use client";

import { useState, useEffect, useCallback, FormEvent } from 'react';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Define the structure of a Memo object
interface Memo {
  id: number;
  content: string;
  created_at: string;
}

// A component to parse and render memo content.
// It finds all tags (e.g., #work/project) and renders them as clickable Badges.
const MemoContent = ({ content, onTagClick }: { content: string, onTagClick: (tag: string) => void }) => {
  const parts = content.split(/(#[\w\/]+)/g); // Split by tags

  return (
    <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
      {parts.map((part, index) => {
        if (part.startsWith('#')) {
          const tag = part.slice(1);
          return (
            <Badge
              key={index}
              variant="outline"
              className="cursor-pointer mx-1"
              onClick={() => onTagClick(tag)}
            >
              {tag}
            </Badge>
          );
        }
        return part;
      })}
    </p>
  );
};


export default function Home() {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [newMemo, setNewMemo] = useState('');
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Function to fetch memos from the API
  const fetchMemos = useCallback(async () => {
    setIsLoading(true);
    let url = '/api/memos';
    if (filterTag) {
      url += `?tag=${filterTag}`;
    }
    try {
      const response = await fetch(url);
      const data = await response.json();
      setMemos(data);
    } catch (error) {
      console.error("Failed to fetch memos:", error);
    } finally {
      setIsLoading(false);
    }
  }, [filterTag]);

  // Fetch memos on component mount and when the filter tag changes
  useEffect(() => {
    fetchMemos();
  }, [fetchMemos]);

  // Handle form submission to create a new memo
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newMemo.trim()) return;

    try {
      const response = await fetch('/api/memos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: newMemo }),
      });

      if (response.ok) {
        setNewMemo(''); // Clear the textarea
        fetchMemos(); // Refresh the memo list
      } else {
        console.error("Failed to create memo");
      }
    } catch (error) {
      console.error("Error submitting memo:", error);
    }
  };

  // Handle clicking on a tag
  const handleTagClick = (tag: string) => {
    if (filterTag === tag) {
      setFilterTag(null); // Click the same tag again to clear the filter
    } else {
      setFilterTag(tag);
    }
  };

  return (
    <main className="container mx-auto max-w-2xl p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold mb-4 text-center">My Flomo</h1>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="mb-6">
        <Textarea
          placeholder="Type your memo here... Use #tags to organize."
          value={newMemo}
          onChange={(e) => setNewMemo(e.target.value)}
          className="mb-2"
          rows={4}
        />
        <Button type="submit">Save Memo</Button>
      </form>

      {/* Filter Status */}
      {filterTag && (
        <div className="mb-4 flex items-center gap-2">
          <p>Filtering by:</p>
          <Badge>
            {filterTag}
            <button onClick={() => setFilterTag(null)} className="ml-2 font-bold text-lg leading-none">&times;</button>
          </Badge>
        </div>
      )}

      {/* Memo List */}
      <div className="space-y-4">
        {isLoading ? (
          <p>Loading memos...</p>
        ) : memos.length > 0 ? (
          memos.map((memo) => (
            <Card key={memo.id}>
              <CardContent className="p-4">
                <MemoContent content={memo.content} onTagClick={handleTagClick} />
              </CardContent>
              <CardFooter className="p-2 text-xs text-gray-500">
                {new Date(memo.created_at).toLocaleString()}
              </CardFooter>
            </Card>
          ))
        ) : (
          <p className="text-center text-gray-500">No memos found. Start by writing one!</p>
        )}
      </div>
    </main>
  );
}
