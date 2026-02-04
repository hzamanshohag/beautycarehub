"use client";

import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/modules/services/category/category.service";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";
import { MoreVertical, Plus, Search } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ Search + Pagination states
  const [searchId, setSearchId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // ✅ Create Modal
  const [openCreate, setOpenCreate] = useState(false);

  // ✅ Edit Modal
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);

  // ✅ Form State
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState("");
  const [isActive, setIsActive] = useState(true);

  // ✅ Fetch categories
  const fetchCategories = async () => {
    setLoading(true);
    const res = await getAllCategories();
    setCategories(Array.isArray(res?.data) ? res.data : []);
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // ✅ filter by ID OR Name
  const filteredCategories = useMemo(() => {
    if (!searchId.trim()) return categories;

    const query = searchId.toLowerCase();

    return categories.filter(
      (cat) =>
        cat?._id?.toLowerCase().includes(query) ||
        cat?.name?.toLowerCase().includes(query),
    );
  }, [categories, searchId]);

  // ✅ reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchId]);

  // ✅ pagination calculation
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);

  const paginatedCategories = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return filteredCategories.slice(start, end);
  }, [filteredCategories, currentPage]);

  // ✅ Open Create Modal
  const openCreateModal = () => {
    setName("");
    setPhoto("");
    setIsActive(true);
    setOpenCreate(true);
  };

  // ✅ Open Edit Modal
  const openEditModal = (category: any) => {
    setSelectedCategory(category);
    setName(category?.name || "");
    setPhoto(category?.photo || "");
    setIsActive(!!category?.isActive);
    setOpenEdit(true);
  };

  // ✅ Create Category
  const handleCreate = async () => {
    if (!name.trim()) return toast.error("Category name is required!");
    if (!photo.trim()) return toast.error("Photo URL is required!");

    const payload = { name, photo, isActive };

    const res = await createCategory(payload);

    if (res?.status || res?.success) {
      toast.success("Category created ✅");
      setOpenCreate(false);
      fetchCategories();
    } else {
      toast.error(res?.message || "Create failed ❌");
    }
  };

  // ✅ Update Category
  const handleUpdate = async () => {
    if (!selectedCategory?._id) return;

    if (!name.trim()) return toast.error("Category name is required!");
    if (!photo.trim()) return toast.error("Photo URL is required!");

    const payload = { name, photo, isActive };

    const res = await updateCategory(selectedCategory._id, payload);

    if (res?.status || res?.success) {
      toast.success("Category updated ✅");
      setOpenEdit(false);
      fetchCategories();
    } else {
      toast.error(res?.message || "Update failed ❌");
    }
  };

  // ✅ Delete Category
  const handleDelete = async (id: string) => {
    const res = await deleteCategory(id);

    if (res?.status || res?.success) {
      toast.success("Category deleted ✅");
      fetchCategories();
    } else {
      toast.error(res?.message || "Delete failed ❌");
    }
  };

  return (
    <div className="p-6 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Categories</h1>

        <Button
          onClick={openCreateModal}
          className="bg-red-600 hover:bg-red-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Category
        </Button>
      </div>

      {/* ✅ Search */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            placeholder="Search by Category ID & Name..."
            className="pl-9"
          />
        </div>

        {searchId && (
          <Button variant="outline" onClick={() => setSearchId("")}>
            Clear
          </Button>
        )}
      </div>

      {/* ✅ Table */}
      <div className="overflow-x-auto border rounded-lg bg-white">
        <table className="w-full text-sm min-w-[1000px]">
          <thead className="bg-gray-100 border-b">
            <tr>
              {/* ✅ NEW ID COLUMN */}
              <th className="text-left px-4 py-3">Category ID</th>

              <th className="text-left px-4 py-3">Photo</th>
              <th className="text-left px-4 py-3">Name</th>
              <th className="text-left px-4 py-3">Active</th>
              <th className="text-right px-4 py-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-6">
                  Loading...
                </td>
              </tr>
            ) : paginatedCategories.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-500">
                  No categories found ❌
                </td>
              </tr>
            ) : (
              paginatedCategories.map((cat) => (
                <tr key={cat._id} className="border-b hover:bg-gray-50">
                  {/* ✅ CATEGORY _id */}
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">
                    {cat._id}
                  </td>

                  <td className="px-4 py-3">
                    <img
                      src={cat.photo}
                      alt={cat.name}
                      className="w-10 h-10 rounded-md object-cover border"
                    />
                  </td>

                  <td className="px-4 py-3 font-medium">{cat.name}</td>

                  <td className="px-4 py-3">
                    {cat.isActive ? "✅ Active" : "❌ Inactive"}
                  </td>

                  <td className="px-4 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-5 w-5" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end" className="w-36">
                        <DropdownMenuItem onClick={() => openEditModal(cat)}>
                          Edit
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => handleDelete(cat._id)}
                          className="text-red-600 focus:text-red-600"
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-5">
          <p className="text-sm text-gray-500">
            Page {currentPage} of {totalPages}
          </p>

          <div className="flex gap-2 flex-wrap">
            <Button
              variant="outline"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              Prev
            </Button>

            {Array.from({ length: totalPages }).map((_, i) => {
              const page = i + 1;
              return (
                <Button
                  key={page}
                  variant={page === currentPage ? "default" : "outline"}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              );
            })}

            <Button
              variant="outline"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* ✅ Create Modal */}
      <Dialog open={openCreate} onOpenChange={setOpenCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Category</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-3">
            <div>
              <label className="text-sm font-medium">Category Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div>
              <label className="text-sm font-medium">Photo URL</label>
              <Input value={photo} onChange={(e) => setPhoto(e.target.value)} />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Active</label>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>

            <Button
              onClick={handleCreate}
              className="w-full bg-red-600 hover:bg-red-700"
            >
              Create
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ✅ Edit Modal */}
      <Dialog open={openEdit} onOpenChange={setOpenEdit}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-3">
            <div>
              <label className="text-sm font-medium">Category Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div>
              <label className="text-sm font-medium">Photo URL</label>
              <Input value={photo} onChange={(e) => setPhoto(e.target.value)} />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Active</label>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>

            <Button
              onClick={handleUpdate}
              className="w-full bg-gray-900 hover:bg-gray-900/90"
            >
              Update
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
