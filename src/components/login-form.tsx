import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from './ui/card'
import { useNavigate } from 'react-router'
import { useMutation } from '@tanstack/react-query'
import { loginRequest, LoginRequest, LoginResponse } from '@/api/login'
import { useAuthStore } from '@/store/login-store'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Eye, EyeOff } from 'lucide-react'
import React from 'react'

const loginSchema = z.object({
    username: z
        .string()
        .min(1, 'No. HP atau email wajib diisi')
        .refine(
            (value) =>
                /^(\+62|62|0)[0-9]{9,13}$/.test(value) ||
                z.string().email().safeParse(value).success,
            'Masukkan No. HP atau email yang valid'
        ),
    pin: z.string().regex(/^[0-9]{6}$/, 'PIN harus 6 digit angka'),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    const [showPin, setShowPin] = React.useState(false)
    const navigate = useNavigate()
    const { setUser } = useAuthStore()

    const form = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            username: '',
            pin: '',
        },
    })

    const mutation = useMutation<LoginResponse, Error, LoginRequest>({
        mutationFn: loginRequest,
        onSuccess: (response) => {
            if (response.data) {
                setUser(response.data)
                navigate('/dashboard')
            }
        },
        onError: (error) => {
            toast.error(`Gagal login: ${error.message}`)
        },
    })

    const onSubmit = (values: LoginFormData) => {
        mutation.mutate(values)
    }

    return (
        <div className={cn('flex flex-col gap-6', className)} {...props}>
            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">Selamat Datang</CardTitle>
                    <CardDescription>
                        Silahkan login dengan akun operator anda
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="grid gap-6"
                        >
                            <FormField
                                control={form.control}
                                name="username"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            No. HP atau Email Operator
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                type="text"
                                                placeholder="contoh: 083175087398"
                                                autoComplete="username"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="pin"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>PIN</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Input
                                                    type={
                                                        showPin
                                                            ? 'text'
                                                            : 'password'
                                                    }
                                                    inputMode="numeric"
                                                    maxLength={6}
                                                    placeholder="6 digit angka"
                                                    autoComplete="current-password"
                                                    className={cn(
                                                        'pr-10',
                                                        field.value &&
                                                            'tracking-[0.5em]'
                                                    )}
                                                    {...field}
                                                    onChange={(e) =>
                                                        field.onChange(
                                                            e.target.value
                                                                .replace(
                                                                    /\D/g,
                                                                    ''
                                                                )
                                                                .slice(0, 6)
                                                        )
                                                    }
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowPin(!showPin)
                                                    }
                                                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                                                    aria-label={
                                                        showPin
                                                            ? 'Sembunyikan PIN'
                                                            : 'Tampilkan PIN'
                                                    }
                                                >
                                                    {showPin ? (
                                                        <EyeOff className="size-4" />
                                                    ) : (
                                                        <Eye className="size-4" />
                                                    )}
                                                </button>
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={mutation.isPending}
                            >
                                {mutation.isPending
                                    ? 'Memproses...'
                                    : 'Login Sekarang'}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    )
}
