import { supabase } from "../lib/supabaseClient";
import { useState } from "react";
import { redirect } from "next/navigation";
interface jsonData {
  id: number;
  value: string;
  question: string;
  answer: string;
}
interface createjsonData {
  question: string;
  answer: string;
}
interface FAQSProps {
  description: createjsonData;
}

interface FAQSUpdateProps {
  description: jsonData;
  id: number;
}

export async function createFAQs({ description }: FAQSProps) {
  const { data, error } = await supabase
    .from("faqs")
    .insert({
      question: description.question,
      answer: description.answer,
    })
    .select();
  if (data) {
    console.log("FAQ successfully added", data);
  } else {
    console.log("Error addition: ", error);
  }
}
// update faqs description to the database
export async function updateFAQS({ description, id }: FAQSUpdateProps) {
  try {
    const { data, error } = await supabase
      .from("faqs")
      .update({
        value: description.value,
        question: description.question,
        answer: description.answer,
      })
      .eq("id", id)
      .select();
    if (error) {
      console.log("Error update: ", error);
      return false;
    }
    if (data) {
      console.log("Update successful: ", data);
      return true;
    }
  } catch (err) {
    console.error("Unexpected error:", err);
    return false;
  }
}
// delete specific faq
export async function deleteFaqs(id: number) {
  const { data, error } = await supabase
    .from("faqs")
    .delete()
    .eq("id", id)
    .select();
  if (data) {
    console.log("Deleted successfully: ", data);
    return true;
  }
  if (error) {
    console.log("Delete failed: ", error);
    return false;
  }
}
// get all faqs questions
export async function getAllFaqs() {
  const { data, error } = await supabase
    .from("faqs")
    .select("id,question,answer,value")
    .order("created_at", { ascending: true });
  if (data) {
    console.log(data);
  }
  return data;
}
