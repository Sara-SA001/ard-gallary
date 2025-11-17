"use client";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Artist } from "../artist/page";

export interface Response {
  message: string;
  success: boolean;
  data: Artist[];
}

const HomePage = () => {
  const router = useRouter();

  const { data: healthResponse } = useQuery<Response>({
    queryKey: ["health"],
    queryFn: async () => {
      const response = await axios.get<Response>(`http://192.168.0.11:4000`);
      return response.data;
    },
  });

  const {
    data: artistsResponse,
    isLoading,
    isError,
  } = useQuery<Response>({
    queryKey: ["artists"],
    queryFn: async () => {
      const response = await axios.get<Response>(
        `http://192.168.0.11:4000/api/artists`
      );
      return response.data;
    },
  });

  const getFullImageUrl = (image: string) => {
    if (image && image.trim().startsWith("upload")) {
      return `http://192.168.0.11:4000/${image.trim()}`;
    }
    return image.trim();
  };

  const goToArtist = (artist: Artist) => {
    sessionStorage.setItem("artistId", artist._id);
    router.push(`/artist`);
  };

  const gotoAddArtist = () => {
    sessionStorage.setItem(
      "artistData",
      JSON.stringify({
        name: "",
        country: "",
        bio: "",
        image: "",
      })
    );
    router.push(`/addArtist`);
  };

  // === تحسين التحميل فقط ===
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-indigo-600 border-t-transparent"></div>
          <p className="text-gray-600 font-medium">Loading artists...</p>
        </div>
      </div>
    );
  }

  // === تحسين حالة الخطأ فقط ===
  if (isError || !artistsResponse?.success) {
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
            Failed to Load
          </h3>
          <p className="text-gray-600 mb-6">
            Could not load artists. Please try again later.
          </p>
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-600 mb-3">
            Artists Gallery
          </h1>
          <p className="text-lg text-gray-600">
            Explore talented artists worldwide
          </p>
        </div>

        {/* Add Button */}
        <div className="flex justify-center mb-10">
          <button
            onClick={gotoAddArtist}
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
            Add Artist
          </button>
        </div>

        {/* Artists Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {artistsResponse.data.map((artist) => (
            <div
              key={artist._id}
              className="group bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
            >
              {/* Image */}
              <div className="relative h-64 overflow-hidden">
                <img
                  src={
                    artist.image
                      ? getFullImageUrl(artist.image)
                      : "/placeholder-artist.jpg"
                  }
                  alt={artist.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/placeholder-artist.jpg";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-4 left-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-sm font-medium flex items-center gap-1">
                    <span>Country</span> {artist.country}
                  </p>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-3">
                <h2 className="text-2xl font-bold text-gray-800 truncate group-hover:text-indigo-600 transition-colors">
                  {artist.name}
                </h2>

                <p className="text-gray-600 text-sm line-clamp-2 leading-relaxed">
                  {artist.bio || "No bio available."}
                </p>

                <div className="flex justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                  <span>
                    Created:{" "}
                    {new Date(artist.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <span>
                    Updated:{" "}
                    {new Date(artist.updatedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>

                <button
                  onClick={() => goToArtist(artist)}
                  className="w-full mt-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-lg hover:from-indigo-700 hover:to-purple-700 transform hover:scale-[1.02] transition-all duration-200 shadow-md"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {artistsResponse.data.length === 0 && (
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
              No Artists Found
            </h3>
            <p className="text-gray-500 mb-6">
              Start by adding your first artist!
            </p>
            <button
              onClick={gotoAddArtist}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Add Artist
            </button>
          </div>
        )}
      </div>

      {/* Background Effects */}
      <div className="fixed top-20 left-10 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="fixed bottom-20 right-10 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
    </div>
  );
};

export default HomePage;
