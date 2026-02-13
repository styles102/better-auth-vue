<script setup lang="ts">
import { useForm } from '@tanstack/vue-form'
import { authClient } from '@/lib/auth-client'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const error = ref<string | null>(null)
const isSubmitting = ref(false)

const form = useForm({
	defaultValues: {
		name: '',
		email: '',
		password: '',
		confirmPassword: '',
	},
	onSubmit: async ({ value }) => {
		error.value = null
		isSubmitting.value = true

		try {
			const { data, error: authError } = await authClient.signUp.email({
				name: value.name,
				email: value.email,
				password: value.password,
			})

			if (authError) {
				error.value = authError.message || 'Failed to sign up'
				return
			}

			if (data) {
				// Successfully signed up, redirect to home or dashboard
				router.push('/')
			}
		} catch (err) {
			error.value = err instanceof Error ? err.message : 'An unexpected error occurred'
		} finally {
			isSubmitting.value = false
		}
	},
})

const validateEmail = (email: string) => {
	if (!email) return 'Email is required'
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
	if (!emailRegex.test(email)) return 'Invalid email address'
	return undefined
}

const validatePassword = (password: string) => {
	if (!password) return 'Password is required'
	if (password.length < 8) return 'Password must be at least 8 characters'
	return undefined
}

const validateConfirmPassword = (confirmPassword: string, password: string) => {
	if (!confirmPassword) return 'Please confirm your password'
	if (confirmPassword !== password) return 'Passwords do not match'
	return undefined
}
</script>

<template>
	<div class="signup-container">
		<div class="signup-card">
			<h1>Create an Account</h1>
			<p class="subtitle">Sign up to get started</p>

			<form
				@submit="
					(e) => {
						e.preventDefault()
						form.handleSubmit()
					}
				"
			>
				<!-- Name Field -->
				<form.Field name="name" :validators="{ onChange: ({ value }) => (!value ? 'Name is required' : undefined) }">
					<template v-slot="{ field, state }">
						<div class="form-group">
							<label :for="field.name">Name</label>
							<input
								:id="field.name"
								:name="field.name"
								:value="field.state.value"
								@input="(e) => field.handleChange((e.target as HTMLInputElement).value)"
								@blur="field.handleBlur"
								type="text"
								placeholder="John Doe"
								:class="{ error: state.meta.errors.length > 0 }"
							/>
							<span v-if="state.meta.errors.length > 0" class="error-message">
								{{ state.meta.errors[0] }}
							</span>
						</div>
					</template>
				</form.Field>

				<!-- Email Field -->
				<form.Field name="email" :validators="{ onChange: ({ value }) => validateEmail(value) }">
					<template v-slot="{ field, state }">
						<div class="form-group">
							<label :for="field.name">Email</label>
							<input
								:id="field.name"
								:name="field.name"
								:value="field.state.value"
								@input="(e) => field.handleChange((e.target as HTMLInputElement).value)"
								@blur="field.handleBlur"
								type="email"
								placeholder="you@example.com"
								:class="{ error: state.meta.errors.length > 0 }"
							/>
							<span v-if="state.meta.errors.length > 0" class="error-message">
								{{ state.meta.errors[0] }}
							</span>
						</div>
					</template>
				</form.Field>

				<!-- Password Field -->
				<form.Field name="password" :validators="{ onChange: ({ value }) => validatePassword(value) }">
					<template v-slot="{ field, state }">
						<div class="form-group">
							<label :for="field.name">Password</label>
							<input
								:id="field.name"
								:name="field.name"
								:value="field.state.value"
								@input="(e) => field.handleChange((e.target as HTMLInputElement).value)"
								@blur="field.handleBlur"
								type="password"
								placeholder="••••••••"
								:class="{ error: state.meta.errors.length > 0 }"
							/>
							<span v-if="state.meta.errors.length > 0" class="error-message">
								{{ state.meta.errors[0] }}
							</span>
						</div>
					</template>
				</form.Field>

				<!-- Confirm Password Field -->
				<form.Field
					name="confirmPassword"
					:validators="{
						onChangeListenTo: ['password'],
						onChange: ({ value, fieldApi }) => {
							const password = fieldApi.form.getFieldValue('password')
							return validateConfirmPassword(value, password)
						},
					}"
				>
					<template v-slot="{ field, state }">
						<div class="form-group">
							<label :for="field.name">Confirm Password</label>
							<input
								:id="field.name"
								:name="field.name"
								:value="field.state.value"
								@input="(e) => field.handleChange((e.target as HTMLInputElement).value)"
								@blur="field.handleBlur"
								type="password"
								placeholder="••••••••"
								:class="{ error: state.meta.errors.length > 0 }"
							/>
							<span v-if="state.meta.errors.length > 0" class="error-message">
								{{ state.meta.errors[0] }}
							</span>
						</div>
					</template>
				</form.Field>

				<!-- Error Message -->
				<div v-if="error" class="error-banner">
					{{ error }}
				</div>

				<!-- Submit Button -->
				<button type="submit" class="submit-btn" :disabled="isSubmitting">
					{{ isSubmitting ? 'Creating Account...' : 'Sign Up' }}
				</button>
			</form>

			<p class="signin-link">
				Already have an account?
				<router-link to="/signin">Sign in</router-link>
			</p>
		</div>
	</div>
</template>

<style scoped>
.signup-container {
	min-height: 100vh;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	padding: 1rem;
}

.signup-card {
	background: white;
	padding: 2rem;
	border-radius: 1rem;
	box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
	width: 100%;
	max-width: 28rem;
}

h1 {
	margin: 0 0 0.5rem 0;
	color: #1a202c;
	font-size: 1.875rem;
	font-weight: 700;
	text-align: center;
}

.subtitle {
	margin: 0 0 2rem 0;
	color: #718096;
	text-align: center;
}

form {
	display: flex;
	flex-direction: column;
	gap: 1.25rem;
}

.form-group {
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
}

label {
	font-weight: 500;
	color: #2d3748;
	font-size: 0.875rem;
}

input {
	padding: 0.75rem;
	border: 1px solid #e2e8f0;
	border-radius: 0.5rem;
	font-size: 1rem;
	transition: all 0.2s;
}

input:focus {
	outline: none;
	border-color: #667eea;
	box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

input.error {
	border-color: #f56565;
}

.error-message {
	color: #f56565;
	font-size: 0.875rem;
	margin-top: -0.25rem;
}

.error-banner {
	padding: 0.75rem;
	background-color: #fed7d7;
	color: #c53030;
	border-radius: 0.5rem;
	font-size: 0.875rem;
}

.submit-btn {
	padding: 0.875rem;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
	border: none;
	border-radius: 0.5rem;
	font-size: 1rem;
	font-weight: 600;
	cursor: pointer;
	transition: transform 0.2s, box-shadow 0.2s;
}

.submit-btn:hover:not(:disabled) {
	transform: translateY(-1px);
	box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.submit-btn:disabled {
	opacity: 0.6;
	cursor: not-allowed;
}

.signin-link {
	text-align: center;
	margin-top: 1.5rem;
	color: #718096;
	font-size: 0.875rem;
}

.signin-link a {
	color: #667eea;
	font-weight: 600;
	text-decoration: none;
}

.signin-link a:hover {
	text-decoration: underline;
}
</style>
