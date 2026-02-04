"use client";

import {
  createHero,
  deleteHero,
  getAllHero,
  updateHero,
} from "@/modules/services/hero/hero.service";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";
import { MoreVertical, Plus, Trash2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

type HeroImage = {
  image: string;
  alt: string;
  link: string;
};

type HeroType = {
  _id: string;
  carouselImages: HeroImage[];
  sideImages: HeroImage[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export default function HeroPage() {
  const [heroes, setHeroes] = useState<HeroType[]>([]);
  const [loading, setLoading] = useState(false);

  const [openEdit, setOpenEdit] = useState(false);

  const [carouselImages, setCarouselImages] = useState<HeroImage[]>([]);
  const [sideImages, setSideImages] = useState<HeroImage[]>([]);
  const [isActive, setIsActive] = useState(true);

  // ✅ take latest hero (last created)
  const hero = useMemo(() => {
    if (!heroes.length) return null;
    return heroes[heroes.length - 1]; // latest hero
  }, [heroes]);

  // ✅ Fetch heroes from backend
  const fetchHero = async () => {
    setLoading(true);
    try {
      const res = await getAllHero();

      // ✅ YOUR EXACT API: { status, statusCode, message, data: [] }
      const heroList = res?.data || [];

      setHeroes(Array.isArray(heroList) ? heroList : []);
    } catch (error) {
      console.log("FETCH HERO ERROR:", error);
      toast.error("Failed to fetch hero ❌");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHero();
  }, []);

  // ✅ Create first hero only (if not exists)
  const handleCreateHero = async () => {
    if (heroes.length >= 1) {
      toast.error("Hero already exists ❌");
      return;
    }

    try {
      const payload = {
        carouselImages: [],
        sideImages: [],
        isActive: true,
      };

      const res = await createHero(payload);

      const success = res?.status === true || res?.statusCode === 201;

      if (success) {
        toast.success("Hero section created successfully ✅");
        fetchHero();
      } else {
        toast.error(res?.message || "Create failed ❌");
      }
    } catch (error: any) {
      console.log("CREATE HERO ERROR:", error);
      toast.error(error?.response?.data?.message || "Something went wrong ❌");
    }
  };

  // ✅ Open Edit Modal
  const openEditModal = () => {
    if (!hero?._id) {
      toast.error("Hero ID not found ❌");
      return;
    }

    setCarouselImages(hero?.carouselImages || []);
    setSideImages(hero?.sideImages || []);
    setIsActive(!!hero?.isActive);

    setOpenEdit(true);
  };

  // ✅ Update hero
  const handleUpdate = async () => {
    if (!hero?._id) {
      toast.error("Hero ID not found ❌");
      return;
    }

    try {
      const payload = {
        carouselImages,
        sideImages,
        isActive,
      };

      const res = await updateHero(hero._id, payload);

      const success = res?.status === true || res?.statusCode === 200;

      if (success) {
        toast.success("Hero updated ✅");
        setOpenEdit(false);
        fetchHero();
      } else {
        toast.error(res?.message || "Update failed ❌");
      }
    } catch (error: any) {
      console.log("UPDATE ERROR:", error);
      toast.error(error?.response?.data?.message || "Something went wrong ❌");
    }
  };

  // ✅ Delete hero
  const handleDeleteHero = async () => {
    if (!hero?._id) return;

    try {
      const res = await deleteHero(hero._id);

      const success = res?.status === true || res?.statusCode === 200;

      if (success) {
        toast.success("Hero deleted ✅");
        setHeroes([]);
      } else {
        toast.error(res?.message || "Delete failed ❌");
      }
    } catch (error) {
      console.log("DELETE ERROR:", error);
      toast.error("Delete failed ❌");
    }
  };

  // ✅ handlers for form inputs
  const handleCarouselChange = (
    index: number,
    field: keyof HeroImage,
    value: string,
  ) => {
    const updated = [...carouselImages];
    updated[index] = { ...updated[index], [field]: value };
    setCarouselImages(updated);
  };

  const handleSideChange = (
    index: number,
    field: keyof HeroImage,
    value: string,
  ) => {
    const updated = [...sideImages];
    updated[index] = { ...updated[index], [field]: value };
    setSideImages(updated);
  };

  const addCarouselImage = () => {
    setCarouselImages([...carouselImages, { image: "", alt: "", link: "" }]);
  };

  const addSideImage = () => {
    setSideImages([...sideImages, { image: "", alt: "", link: "" }]);
  };

  const deleteCarouselImage = (index: number) => {
    setCarouselImages(carouselImages.filter((_, i) => i !== index));
  };

  const deleteSideImage = (index: number) => {
    setSideImages(sideImages.filter((_, i) => i !== index));
  };

  return (
    <div className="p-6 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Hero Section</h1>

        {/* ✅ Create Button */}
        <Button
          onClick={handleCreateHero}
          disabled={heroes.length >= 1}
          className="bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4 mr-2" />
          {heroes.length >= 1 ? "Hero Already Created" : "Create Hero"}
        </Button>
      </div>

      {/* ✅ If hero not exists */}
      {!heroes.length ? (
        <div className="border rounded-lg bg-white p-10 text-center text-gray-500">
          No hero data found ❌ <br />
          Click <b>Create Hero</b> to add your first data ✅
        </div>
      ) : (
        <div className="overflow-x-auto border rounded-lg bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="text-left px-4 py-3">Carousel Images</th>
                <th className="text-left px-4 py-3">Side Images</th>
                <th className="text-left px-4 py-3">Active</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="text-center py-6">
                    Loading...
                  </td>
                </tr>
              ) : (
                <tr className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">
                    {hero?.carouselImages?.length || 0}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {hero?.sideImages?.length || 0}
                  </td>
                  <td className="px-4 py-3">
                    {hero?.isActive ? "✅ Active" : "❌ Inactive"}
                  </td>

                  <td className="px-4 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-5 w-5" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end" className="w-36">
                        <DropdownMenuItem onClick={openEditModal}>
                          Edit Images
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={handleDeleteHero}
                          className="text-red-600 focus:text-red-600"
                        >
                          Delete Hero
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ✅ Edit Modal */}
      <Dialog open={openEdit} onOpenChange={setOpenEdit}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Edit Hero Section</DialogTitle>
          </DialogHeader>

          <div className="flex items-center justify-between border rounded-lg p-3">
            <p className="text-sm font-medium">Hero Active</p>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>

          {/* Carousel Images */}
          <div className="mt-4 border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-sm">Carousel Images</h2>
              <Button type="button" size="sm" onClick={addCarouselImage}>
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </div>

            <div className="space-y-4">
              {carouselImages.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 md:grid-cols-3 gap-3 border p-3 rounded-lg"
                >
                  <Input
                    placeholder="Image URL"
                    value={item.image}
                    onChange={(e) =>
                      handleCarouselChange(idx, "image", e.target.value)
                    }
                  />
                  <Input
                    placeholder="Alt Text"
                    value={item.alt}
                    onChange={(e) =>
                      handleCarouselChange(idx, "alt", e.target.value)
                    }
                  />
                  <div className="flex gap-2">
                    <Input
                      placeholder="Link"
                      value={item.link}
                      onChange={(e) =>
                        handleCarouselChange(idx, "link", e.target.value)
                      }
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="destructive"
                      onClick={() => deleteCarouselImage(idx)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Side Images */}
          <div className="mt-4 border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-sm">Side Images</h2>
              <Button type="button" size="sm" onClick={addSideImage}>
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </div>

            <div className="space-y-4">
              {sideImages.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 md:grid-cols-3 gap-3 border p-3 rounded-lg"
                >
                  <Input
                    placeholder="Image URL"
                    value={item.image}
                    onChange={(e) =>
                      handleSideChange(idx, "image", e.target.value)
                    }
                  />
                  <Input
                    placeholder="Alt Text"
                    value={item.alt}
                    onChange={(e) =>
                      handleSideChange(idx, "alt", e.target.value)
                    }
                  />
                  <div className="flex gap-2">
                    <Input
                      placeholder="Link"
                      value={item.link}
                      onChange={(e) =>
                        handleSideChange(idx, "link", e.target.value)
                      }
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="destructive"
                      onClick={() => deleteSideImage(idx)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Button
            onClick={handleUpdate}
            className="w-full mt-5 bg-red-600 hover:bg-red-700"
          >
            Save Changes
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
