import { logout, loginOperator } from './url'

export interface ErrorResponse {
    message: string
}

export interface LoginRequest {
    username: string
    pin: string
}

export interface LoginResponse {
    status: number | string
    message: string
    data?: {
        nama_lengkap: string
        kelurahan: string
        mobile: string
        email: string
        token: string
    }
}

export const loginRequest = async (
    data: LoginRequest
): Promise<LoginResponse> => {
    const body = new URLSearchParams()
    body.append('username', data.username)
    body.append('pin', data.pin)

    const response = await fetch(loginOperator, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
    })

    const responseData: LoginResponse = await response.json()

    // Kolom yang kosong dijawab HTTP 200 dengan status "failed", jadi
    // response.ok saja tidak cukup untuk membedakan sukses dan gagal.
    if (!response.ok || !responseData.data?.token) {
        throw new Error(responseData.message || 'Login gagal')
    }

    return responseData
}

export const logoutAUTH = async (token?: string): Promise<void> => {
    if (token) {
        const formData = new FormData()
        formData.append('token', token)

        const response = await fetch(logout, {
            method: 'POST',
            body: formData,
        })

        if (!response.ok) {
            const error: ErrorResponse = await response.json()
            throw new Error(error.message || 'Logout failed')
        }
    }
}
