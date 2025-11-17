"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

// === الأنواع كما هي بالضبط ===
export interface Person {
  id: string;
  name: string;
  email: string;
}

export interface Artist {
  _id: string;
  name: string;
  country: string;
  bio: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export interface Artwork {
  artistId: Artist;
  category: string;
  createdAt: string;
  createdBy: Person;
  image: string;
  title: string;
  updatedAt: string;
  year: number;
  _id: string;
}

const ArtworkPage = () => {
  // === نفس الـ query بالضبط ===
  const {
    data: artworks,
    isLoading,
    isError,
  } = useQuery<Artwork[]>({
    queryKey: ["artworks", "person"],
    queryFn: async () => {
      const response = await axios.get<Artwork[]>(
        `http://192.168.0.11:4000/api/artworks `
      );
      return response.data;
    },
  });

  // === دالة مساعدة للصور (مثل HomePage) ===
  const getFullImageUrl = (image: string) => {
    if (image && image.trim().startsWith("upload")) {
      return `http://192.168.0.11:4000/${image.trim()}`;
    }
    return image.trim() || "/placeholder-artwork.jpg";
  };

  // === تحسين التحميل (UI فقط) ===
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="h-10 bg-gray-200 rounded-xl w-64 mx-auto mb-10 animate-pulse"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden animate-pulse"
              >
                <div className="h-64 bg-gray-300"></div>
                <div className="p-6 space-y-3">
                  <div className="h-6 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // === تحسين الخطأ (UI فقط) ===
  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-50 px-4">
        <div className="text-center p-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl max-w-md">
          <div className="w-20 h-20 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg
              className="w-10 h-10 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            Failed to Load Artworks
          </h3>
          <p className="text-gray-600 mb-6">Please try again later.</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // === تحسين العرض (UI فقط) ===
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-600 mb-3">
            Artworks Gallery
          </h1>
          <p className="text-lg text-gray-600">
            Explore stunning creations by talented artists
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {(artworks || []).map((artwork) => (
            <div
              key={artwork._id}
              className="group bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
            >
              {/* Image */}
              <div className="relative h-64 overflow-hidden">
                <img
                  src={getFullImageUrl(artwork.image)}
                  alt={artwork.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/placeholder-artwork.jpg";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-4 left-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-sm font-medium">{artwork.year}</p>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-3">
                <h3 className="text-xl font-bold text-gray-800 truncate group-hover:text-indigo-600 transition-colors">
                  {artwork.title}
                </h3>

                <p className="text-sm text-purple-600 font-medium">
                  by {artwork.artistId?.name || "Unknown"}
                </p>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    {artwork.category}
                  </span>
                  <span>
                    {new Date(artwork.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-500">
                    Created by: {artwork.createdBy?.name || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {(!artworks || artworks.length === 0) && (
          <div className="text-center py-20">
            <div className="w-32 h-32 mx-auto mb-6 bg-gray-200 rounded-full flex items-center justify-center">
              <svg
                className="w-16 h-16 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0H5m14 0h2m-2 0H3"
                />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-gray-700 mb-2">
              No Artworks Available
            </h3>
            <p className="text-gray-500">Check back soon for new additions!</p>
          </div>
        )}
      </div>

      {/* Background Effects */}
      <div className="fixed top-20 left-10 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="fixed bottom-20 right-10 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
    </div>
  );
};

export default ArtworkPage;
