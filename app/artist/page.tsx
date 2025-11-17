"use client";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Artwork } from "../artwork/page";
import { useState } from "react";

export interface Response {
  message: string;
  success: boolean;
  data: { artist: Artist; artworks: Artwork[] };
}

export interface Artist {
  _id: string;
  bio: string;
  country: string;
  createdAt: string;
  image: string;
  name: string;
  updatedAt: string;
  _file: File;
}

const ArtistPage = () => {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState();
  const artistId = sessionStorage.getItem("artistId");

  const {
    data: response,
    isLoading,
    isError,
  } = useQuery<Response>({
    queryKey: ["artist", artistId],
    queryFn: async () => {
      const res = await axios.get<Response>(
        `http://192.168.0.11:4000/api/artists/${artistId}`
      );
      return res.data;
    },
    enabled: !!artistId,
  });

  const artist = response?.data?.artist;
  const artworks = response?.data?.artworks || [];

  // === لا يوجد artistId ===
  if (!artistId) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-red-50 to-pink-50">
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
            Artist Not Found
          </h3>
          <p className="text-gray-600">No artist ID was provided.</p>
        </div>
      </div>
    );
  }

  // === تحميل ===
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-indigo-600 border-t-transparent"></div>
          <p className="text-gray-600 font-medium">Loading artist...</p>
        </div>
      </div>
    );
  }

  // === خطأ أو لا بيانات ===
  if (isError || !response?.success || !artist) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-red-50 to-pink-50">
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
            Failed to Load Artist
          </h3>
          <p className="text-gray-600 mb-6">Please try again later.</p>
          <button
            onClick={() => router.back()}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const getFullImageUrl = (image: string) => {
    if (image && image.trim().startsWith("upload")) {
      return `http://192.168.0.11:4000/${image.trim()}`;
    }
    return image.trim();
  };

  const editArtist = (data: Artist) => {
    sessionStorage.setItem(
      "artistData",
      JSON.stringify({
        name: data.name,
        country: data.country,
        bio: data.bio,
        image: data.image,
      })
    );
    router.push(`/addArtist`);
  };

  const gotoAddArtWork = (data: Artist["_id"]) => {
    sessionStorage.setItem(
      "artWorkData",
      JSON.stringify({
        title: "",
        artistId: data,
        year: "",
        category: "",
        image: "",
      })
    );
    router.push(`/addArtWork`);
  };

  const editArtWork = (data: Artwork) => {
    sessionStorage.setItem(
      "artWorkData",
      JSON.stringify({
        title: data.title,
        artistId: data.artistId,
        year: data.year,
        category: data.category,
        image: data.image,
      })
    );
    router.push(`/addArtWork`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="group mb-8 flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-semibold transition-all duration-300"
        >
          <svg
            className="w-5 h-5 group-hover:-translate-x-1 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back
        </button>

        {/* Add Artwork Button */}
        <div className="flex justify-center mb-10">
          <button
            onClick={() => gotoAddArtWork(artist._id)}
            className="group flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
          >
            <svg
              className="w-5 h-5 group-hover:rotate-90 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Artwork
          </button>
        </div>

        {/* Artist Card */}
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden mb-12">
          <div className="md:flex">
            {/* Artist Image */}
            <div className="md:w-1/3">
              <div className="relative h-64 md:h-full overflow-hidden">
                <img
                  src={
                    artist.image
                      ? getFullImageUrl(artist.image)
                      : "/placeholder-artist.jpg"
                  }
                  alt={artist.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/placeholder-artist.jpg";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
              </div>
            </div>

            {/* Artist Info */}
            <div className="md:w-2/3 p-8 space-y-5">
              <div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 mb-2">
                  {artist.name}
                </h1>
                <p className="text-xl text-purple-600 font-medium flex items-center gap-2">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  {artist.country}
                </p>
              </div>

              <p className="text-gray-700 leading-relaxed text-lg">
                {artist.bio || "No biography available."}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  Created:{" "}
                  {new Date(artist.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  Updated:{" "}
                  {new Date(artist.updatedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>

              <button
                onClick={() => editArtist(artist)}
                className="px-6 py-2.5 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-medium rounded-lg hover:from-yellow-600 hover:to-orange-600 transform hover:scale-105 transition-all duration-200 shadow-md"
              >
                Edit Artist
              </button>
            </div>
          </div>
        </div>

        {/* Artworks Section */}
        <div>
          <h2 className="text-3xl font-extrabold text-gray-800 mb-8 flex items-center gap-3">
            <span className="text-purple-600">Artworks</span>
            <span className="text-gray-400">({artworks.length})</span>
          </h2>

          {artworks.length === 0 ? (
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
                No Artworks Yet
              </h3>
              <p className="text-gray-500">
                This artist hasn't added any artwork.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {artworks.map((artwork) => (
                <div
                  key={artwork._id}
                  className="group bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={
                        artwork.image
                          ? getFullImageUrl(artwork.image)
                          : "/placeholder-artwork.jpg"
                      }
                      alt={artwork.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/placeholder-artwork.jpg";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="absolute bottom-3 left-3 right-3 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <p className="text-sm font-semibold truncate">
                        {artwork.title}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 space-y-2">
                    <h3 className="font-bold text-gray-800 truncate group-hover:text-purple-600 transition-colors">
                      {artwork.title}
                    </h3>
                    <p className="text-sm text-indigo-600 font-medium">
                      {artwork.category}
                    </p>
                    <p className="text-xs text-gray-600">
                      Year: {artwork.year}
                    </p>
                    <p className="text-xs text-gray-500">
                      Created:{" "}
                      {new Date(artwork.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>

                    <button
                      onClick={() => editArtWork(artwork)}
                      className="w-full mt-3 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-sm font-medium rounded-lg hover:from-yellow-600 hover:to-orange-600 transform hover:scale-[1.02] transition-all duration-200 shadow-md"
                    >
                      Edit Artwork
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Background Effects */}
      <div className="fixed top-20 left-10 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="fixed bottom-20 right-10 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
    </div>
  );
};

export default ArtistPage;
