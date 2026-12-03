"use client";

import { useState } from "react";
import { Loader2, PencilIcon, PlusIcon, ShoppingCartIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import type { IUser } from "@/interfaces";
import { updateUserCourses } from "@/server-actions/users";
import { useUserStore } from "@/store";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "./empty-state";
import { SectionHeader } from "./section-header";
import { CourseForm, type ICourse } from "./course-form";
import { BannerImage, isHttpUrl, TechChips } from "./shared-fields";

export function Courses() {
  const user = useUserStore((state) => state.user);
  const [formOpen, setFormOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const openForm = (index: number | null) => {
    setEditIndex(index);
    setFormOpen(true);
  };

  const courses = user?.courses ?? [];

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Courses"
        description="Courses you teach or sell, with where to buy them."
        action={
          <Button onClick={() => openForm(null)} disabled={!user}>
            <PlusIcon />
            Add course
          </Button>
        }
      />

      {!user ? (
        <CoursesSkeleton />
      ) : courses.length === 0 ? (
        <EmptyState
          title="No courses added"
          description="Add a course with an image, a short description and a link where people can buy it."
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {courses.map((course, index) => (
            <li key={`${course.title}-${index}`}>
              <CourseCard
                course={course}
                onEdit={() => openForm(index)}
                onDelete={() => setDeleteIndex(index)}
              />
            </li>
          ))}
        </ul>
      )}

      {user && (
        <>
          <CourseForm open={formOpen} onOpenChange={setFormOpen} user={user} editIndex={editIndex} />
          <DeleteCourseDialog user={user} index={deleteIndex} onClose={() => setDeleteIndex(null)} />
        </>
      )}
    </div>
  );
}

function CourseCard({
  course,
  onEdit,
  onDelete,
}: {
  course: ICourse;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const hasPurchaseLink = course.purchase_link !== "" && isHttpUrl(course.purchase_link);

  return (
    <Card className="h-full overflow-hidden pt-0">
      <BannerImage src={course.image} alt={`${course.title} cover`} />
      <CardHeader>
        <CardTitle>{course.title}</CardTitle>
        <CardAction className="flex gap-1">
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${course.title}`} onClick={onEdit}>
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${course.title}`}
            className="text-destructive hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2Icon />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3 text-sm">
        <p className="whitespace-pre-line">{course.description}</p>
        <TechChips items={course.tech_stack} />
      </CardContent>
      {hasPurchaseLink && (
        <CardFooter>
          <a
            href={course.purchase_link}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ size: "sm" })}
          >
            <ShoppingCartIcon />
            Buy now
          </a>
        </CardFooter>
      )}
    </Card>
  );
}

function DeleteCourseDialog({
  user,
  index,
  onClose,
}: {
  user: IUser;
  index: number | null;
  onClose: () => void;
}) {
  const setUser = useUserStore((state) => state.setUser);
  const [isDeleting, setIsDeleting] = useState(false);
  const courses = user.courses ?? [];
  const course = index !== null ? courses[index] : undefined;

  const onDelete = async () => {
    if (index === null) return;
    setIsDeleting(true);
    const result = await updateUserCourses({
      userId: user.id,
      courses: courses.filter((_, i) => i !== index),
    });
    setIsDeleting(false);

    if (!result.success) {
      toast.error(result.error ?? "Could not delete this course. Please try again.");
      return;
    }

    setUser(result.data as IUser);
    toast.success("Course deleted.");
    onClose();
  };

  return (
    <AlertDialog
      open={index !== null}
      onOpenChange={(open) => {
        if (!open && !isDeleting) onClose();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this course?</AlertDialogTitle>
          <AlertDialogDescription>
            {course
              ? `${course.title} will be removed from your portfolio.`
              : "This course will be removed from your portfolio."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onDelete} disabled={isDeleting}>
            {isDeleting && <Loader2 className="animate-spin" />}
            {isDeleting ? "Deleting…" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function CoursesSkeleton() {
  return (
    <div aria-busy className="grid gap-4 md:grid-cols-2">
      {[0, 1].map((item) => (
        <div key={item} className="h-72 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}
