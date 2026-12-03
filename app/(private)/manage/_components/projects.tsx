"use client";

import { useState } from "react";
import { CodeIcon, ExternalLinkIcon, Loader2, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import type { IUser } from "@/interfaces";
import { updateUserProjects } from "@/server-actions/users";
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
import { ProjectForm, type IProject } from "./project-form";
import { BannerImage, isHttpUrl, TechChips } from "./shared-fields";

export function Projects() {
  const user = useUserStore((state) => state.user);
  const [formOpen, setFormOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const openForm = (index: number | null) => {
    setEditIndex(index);
    setFormOpen(true);
  };

  const projects = user?.projects ?? [];

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Projects"
        description="Things you've built, with screenshots, links and the tech you used."
        action={
          <Button onClick={() => openForm(null)} disabled={!user}>
            <PlusIcon />
            Add project
          </Button>
        }
      />

      {!user ? (
        <ProjectsSkeleton />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects added"
          description="Add a project to show what you built, how it works and where people can try it."
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {projects.map((project, index) => (
            <li key={`${project.title}-${index}`}>
              <ProjectCard
                project={project}
                onEdit={() => openForm(index)}
                onDelete={() => setDeleteIndex(index)}
              />
            </li>
          ))}
        </ul>
      )}

      {user && (
        <>
          <ProjectForm open={formOpen} onOpenChange={setFormOpen} user={user} editIndex={editIndex} />
          <DeleteProjectDialog user={user} index={deleteIndex} onClose={() => setDeleteIndex(null)} />
        </>
      )}
    </div>
  );
}

function ProjectCard({
  project,
  onEdit,
  onDelete,
}: {
  project: IProject;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const links = [
    { href: project.demo_link, label: "Live demo", Icon: ExternalLinkIcon },
    { href: project.github_link, label: "GitHub", Icon: CodeIcon },
  ].filter(({ href }) => href && isHttpUrl(href));

  return (
    <Card className="h-full overflow-hidden pt-0">
      <BannerImage src={project.image} alt={`${project.title} screenshot`} />
      <CardHeader>
        <CardTitle>{project.title}</CardTitle>
        <CardAction className="flex gap-1">
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${project.title}`} onClick={onEdit}>
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${project.title}`}
            className="text-destructive hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2Icon />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3 text-sm">
        <p className="whitespace-pre-line">{project.description}</p>
        <TechChips items={project.tech_stack} />
      </CardContent>
      {links.length > 0 && (
        <CardFooter className="gap-2">
          {links.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Icon />
              {label}
            </a>
          ))}
        </CardFooter>
      )}
    </Card>
  );
}

function DeleteProjectDialog({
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
  const projects = user.projects ?? [];
  const project = index !== null ? projects[index] : undefined;

  const onDelete = async () => {
    if (index === null) return;
    setIsDeleting(true);
    const result = await updateUserProjects({
      userId: user.id,
      projects: projects.filter((_, i) => i !== index),
    });
    setIsDeleting(false);

    if (!result.success) {
      toast.error(result.error ?? "Could not delete this project. Please try again.");
      return;
    }

    setUser(result.data as IUser);
    toast.success("Project deleted.");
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
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>
            {project
              ? `${project.title} will be removed from your portfolio.`
              : "This project will be removed from your portfolio."}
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

function ProjectsSkeleton() {
  return (
    <div aria-busy className="grid gap-4 md:grid-cols-2">
      {[0, 1].map((item) => (
        <div key={item} className="h-72 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}
