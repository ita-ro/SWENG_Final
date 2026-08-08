"use client"

import Login from "../../components/login"

export default function LoginPage() {
    return (
        <>
            <script src="https://accounts.google.com/gsi/client" async></script>
            <div id="login" className="flex items-center justify-center my-5">
                <Login />
            </div>
        </>
    )
}