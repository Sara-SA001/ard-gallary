"use client";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import toast, { Toaster } from "react-hot-toast";
import * as yup from "yup";

// === الأنواع كما هي بالضبط ===
interface ArtWorkFormData {
  title: string;
  artistId: string;
  year: number | string;
  category: string;
  image: string;
  _file: FileList | null;
}

interface StoredArtWorkData {
  title: string;
  artistId: string;
  year: string;
  category: string;
  image: string;
  fileName?: string;
  filePreview?: string;
}

// === دالة التحقق من وجود صورة أو ملف (كما هي) ===
const oneOfImageOrFile = (
  image: string | undefined,
  file: File | undefined
) => {
  const hasImage = image && image.trim() !== "";
  const hasFile = file && file.size > 0;
  return (hasImage && !hasFile) || (!hasImage && hasFile);
};

// === مخطط التحقق (كما هو) ===
const schema = yup.object().shape({
  title: yup.string().required("العنوان مطلوب").trim(),
  artistId: yup.string().required(),
  year:
    yup.string().required("السنة مطلوبة").trim() ||
    yup.number().required("السنة مطلوبة"),
  category: yup.string().required("الصنف مطلوبة").trim(),
  image: yup
    .string()
    .url("يجب أن يكون رابط صالح")
    .trim()
    .test("image-or-file", "لا يمكن إرسال رابط وملف معًا", function (value) {
      const file = this.parent._file?.[0];
      return oneOfImageOrFile(value, file);
    })
    .nullable(),
  _file: yup
    .mixed<FileList>()
    .test("file-or-image", "يجب إرسال صورة أو رابط", function (value) {
      const image = this.parent.image;
      const file = value?.[0];
      return oneOfImageOrFile(image, file);
    })
    .test("fileSize", "حجم الملف كبير جدًا (الحد الأقصى 5 ميجا)", (value) =>
      value?.[0] ? value[0].size <= 5 * 1024 * 1024 : true
    )
    .test("fileType", "يجب أن تكون صورة (JPG, PNG, WebP)", (value) =>
      value?.[0]
        ? ["image/jpeg", "image/png", "image/webp"].includes(value[0].type)
        : true
    )
    .nullable(),
});

const AddEditArtWorkPage = () => {
  // === جلب البيانات من sessionStorage (كما هو) ===
  const storedDataString =
    typeof window !== "undefined"
      ? sessionStorage.getItem("artWorkData")
      : null;
  const storedData: StoredArtWorkData = storedDataString
    ? JSON.parse(storedDataString)
    : null;

  const defaultValues: ArtWorkFormData = {
    title: storedData?.title || "",
    artistId: storedData?.artistId || "",
    year: storedData?.year || "",
    category: storedData?.category || "",
    image: storedData?.image || "",
    _file: null,
  };

  const [previewUrl, setPreviewUrl] = useState<string | null>(
    storedData?.filePreview || null
  );

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
    setValue,
  } = useForm<ArtWorkFormData>({
    resolver: yupResolver(schema) as any,
    defaultValues,
    shouldUnregister: false,
  });

  // === مراقبة الحقول (كما هو) ===
  const title = watch("title");
  const year = watch("year");
  const category = watch("category");
  const artistId = watch("artistId");
  const imageUrl = watch("image");
  const fileList = watch("_file");
  const file = fileList?.[0] || null;

  // === تحديث معاينة الصورة (كما هو) ===
  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else if (!imageUrl && !storedData?.filePreview) {
      setPreviewUrl(null);
    }
  }, [file, imageUrl, storedData?.filePreview]);

  // === حفظ البيانات في sessionStorage (كما هو) ===
  useEffect(() => {
    const dataToSave: StoredArtWorkData = {
      title,
      year: JSON.stringify(year),
      category,
      artistId,
      image: imageUrl,
      fileName: file?.name,
      filePreview: previewUrl || undefined,
    };
    sessionStorage.setItem("artWorkData", JSON.stringify(dataToSave));
  }, [title, year, category, artistId, imageUrl, file?.name, previewUrl]);

  const getFullImageUrl = (image: string) => {
    if (image && image.trim().startsWith("upload")) {
      return `http://192.168.0.11:4000/${image.trim()}`;
    }
    return image.trim();
  };

  // === تنظيف عند الخروج (كما هو) ===
  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else if (imageUrl?.trim()) {
      setPreviewUrl(getFullImageUrl(imageUrl));
    } else if (storedData?.filePreview) {
      setPreviewUrl(storedData.filePreview);
    } else {
      setPreviewUrl(null);
    }
  }, [file, imageUrl, storedData?.filePreview]);

  // === mutation (كما هو) ===
  const mutation = useMutation({
    mutationFn: (formData: FormData) => {
      return axios.post("http://192.168.0.11:4000/api/artworks", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: "Bearer " + sessionStorage.getItem("tokenData"),
        },
      });
    },
    onSuccess: () => {
      toast.success("Artwork created successfully!", {
        icon: "success",
        style: {
          background: "linear-gradient(135deg, #d4edda, #a3e4b1)",
          color: "#155724",
          borderRadius: "12px",
          fontWeight: "600",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        },
      });
      reset({
        title: "",
        year: "",
        category: "",
        artistId: "",
        image: "",
        _file: null,
      });
      sessionStorage.removeItem("artWorkData");
      setPreviewUrl(null);
    },
    onError: (error: any) => {
      console.error("API error:", error);
      toast.error("Failed to create artwork!", {
        icon: "warning",
        style: {
          background: "linear-gradient(135deg, #f8d7da, #f5c2c7)",
          color: "#721c24",
          borderRadius: "12px",
          fontWeight: "600",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        },
      });
    },
  });

  // === معالجة الإرسال (كما هو) ===
  const onSubmit: SubmitHandler<ArtWorkFormData> = (data) => {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("year", data.year.toString());
    formData.append("category", data.category);
    formData.append("artistId", data.artistId);

    if (data.image?.trim()) {
      formData.append("imageUrl", getFullImageUrl(data.image));
    }
    if (data._file?.[0]) {
      formData.append("image", data._file[0]);
    }

    mutation.mutate(formData);
  };

  const hasImageUrl = !!imageUrl?.trim();
  const hasFile = !!file;

  return (
    <>
      <Toaster position="top-center" />
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="w-full max-w-lg">
          {/* Glassmorphic Card */}
          <div className="backdrop-blur-xl bg-white/80 shadow-2xl rounded-3xl p-8 border border-white/20">
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-pink-400 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
                <svg
                  className="w-10 h-10 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-gray-800">Add Artwork</h1>
              <p className="text-gray-500 mt-2">Fill in the details below</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title
                </label>
                <input
                  {...register("title")}
                  placeholder="Enter artwork title"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-purple-200 focus:border-purple-500 outline-none transition-all duration-300 bg-white/70 backdrop-blur"
                />
                {errors.title && (
                  <p className="mt-2 text-sm text-red-600 animate-pulse">
                    {errors.title.message}
                  </p>
                )}
              </div>

              {/* Year */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Year
                </label>
                <input
                  {...register("year")}
                  placeholder="e.g. 2023"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-purple-200 focus:border-purple-500 outline-none transition-all duration-300 bg-white/70 backdrop-blur"
                />
                {errors.year && (
                  <p className="mt-2 text-sm text-red-600 animate-pulse">
                    {errors.year.message}
                  </p>
                )}
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <input
                  {...register("category")}
                  placeholder="e.g. Painting, Sculpture"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-purple-200 focus:border-purple-500 outline-none transition-all duration-300 bg-white/70 backdrop-blur"
                />
                {errors.category && (
                  <p className="mt-2 text-sm text-red-600 animate-pulse">
                    {errors.category.message}
                  </p>
                )}
              </div>

              {/* Image Preview */}
              {previewUrl && (
                <div className="flex justify-center -mt-2 mb-4">
                  <div className="relative group">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full max-w-xs h-56 object-cover rounded-xl shadow-lg border-2 border-purple-200"
                    />
                    <div className="absolute inset-0 bg-black/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <p className="text-white font-medium">Preview</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Image URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image URL{" "}
                  <span className="text-xs text-gray-500">(optional)</span>
                </label>
                <input
                  {...register("image")}
                  placeholder="https://example.com/image.jpg"
                  disabled={hasFile}
                  className={`w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-purple-200 focus:border-purple-500 outline-none transition-all duration-300 bg-white/70 backdrop-blur ${
                    hasFile ? "opacity-60 cursor-not-allowed" : ""
                  }`}
                />
                {errors.image && (
                  <p className="mt-2 text-sm text-red-600 animate-pulse">
                    {errors.image.message}
                  </p>
                )}
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Image{" "}
                  <span className="text-xs text-gray-500">
                    (JPG, PNG, WebP)
                  </span>
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  {...register("_file")}
                  disabled={hasImageUrl}
                  className={`w-full px-4 py-3 rounded-xl border border-gray-200 focus-within:ring-4 focus-within:ring-purple-200 focus-within:border-purple-500 outline-none transition-all duration-300 bg-white/70 backdrop-blur file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-gradient-to-r file:from-purple-500 file:to-pink-500 file:text-white hover:file:from-purple-600 hover:file:to-pink-600 cursor-pointer ${
                    hasImageUrl ? "opacity-60 cursor-not-allowed" : ""
                  }`}
                />
                {errors._file && (
                  <p className="mt-2 text-sm text-red-600 animate-pulse">
                    {(errors._file as any).message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={mutation.isPending}
                className={`w-full py-3.5 rounded-xl font-semibold text-white shadow-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-100 ${
                  mutation.isPending
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
                }`}
              >
                {mutation.isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Creating...
                  </span>
                ) : (
                  "Create Artwork"
                )}
              </button>
            </form>
          </div>

          {/* Background Effects */}
          <div className="fixed top-20 left-10 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="fixed bottom-20 right-10 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
        </div>
      </div>
    </>
  );
};

export default AddEditArtWorkPage;
