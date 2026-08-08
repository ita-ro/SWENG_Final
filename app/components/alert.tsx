import { LuCheck, LuCircleAlert, LuCircleX } from "react-icons/lu"
import { createPortal } from "react-dom";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"

interface AlertProps {
  text: string;
  isOpen: boolean;
}

export function SuccessAlert({text, isOpen}:AlertProps) {
  if (typeof document === "undefined") return null;
  return createPortal(
    <Alert className={`fixed bottom-4 right-4 z-[100] duration-1000 max-w-md transition-opacity ease-in-out bg-green-100 dark:bg-green-900 ${isOpen ? "opacity-100" : "opacity-0"}`}>
      <LuCheck />
      <AlertTitle>Success!</AlertTitle>
      { text ? (
        <AlertDescription>{text}</AlertDescription>
      ) : (
        <AlertDescription>Successfully created product!</AlertDescription>
      ) }
    </Alert>,
    document.body
  );
}

export function WarningAlert({text, isOpen}:AlertProps) {
  if (typeof document === "undefined") return null;
  return createPortal(
    <Alert className={`fixed bottom-4 right-4 z-[100] duration-1000 max-w-md transition-opacity ease-in-out bg-yellow-100 dark:bg-yellow-600 ${isOpen ? "opacity-100" : "opacity-0"}`}>
      <LuCircleAlert />
      <AlertTitle>Warning!</AlertTitle>
      <AlertDescription>{text}</AlertDescription>
    </Alert>,
    document.body
  );
}

export function DangerAlert({text, isOpen}:AlertProps) {
  if (typeof document === "undefined") return null;
  return createPortal(
    <Alert className={`fixed bottom-4 right-4 z-[100] duration-1000 max-w-md transition-opacity ease-in-out bg-red-100 dark:bg-red-900 ${isOpen ? "opacity-100" : "opacity-0"}`}>
      <LuCircleX />
      <AlertTitle>Error!</AlertTitle>
      { text ? (
        <AlertDescription>{text}</AlertDescription>
      ) : (
        <AlertDescription>Successfully created product!</AlertDescription>
      ) }
    </Alert>,
    document.body
  );
}