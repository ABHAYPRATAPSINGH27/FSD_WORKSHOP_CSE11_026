import { useState } from "react";
import "./SignUp.css";

export default function SignUp({ onComplete, onLogin }) {
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [error, setError] = useState("");
	const [submitted, setSubmitted] = useState(false);

	function handleSubmit(event) {
		event.preventDefault();

		if (password !== confirmPassword) {
			setError("Passwords do not match.");
			return;
		}

		const formData = new FormData(event.currentTarget);
		onComplete?.({
			name: String(formData.get("name") || "").trim(),
			email: String(formData.get("email") || "").trim(),
		});
		setError("");
		setSubmitted(true);
	}

	return (
		<main className="signup-screen">
			<section className="signup-card" aria-labelledby="signup-title">
				<a className="signup-logo" href="#signup" aria-label="API Tester home">
					<span className="signup-logo-mark" aria-hidden="true">A</span>
					<span>API Tester</span>
				</a>

				{submitted ? (
					<div className="signup-complete" role="status">
						<span className="signup-check" aria-hidden="true">✓</span>
						<p className="signup-kicker">Account request complete</p>
						<h1 id="signup-title">You&apos;re all set.</h1>
						<p className="signup-copy">
							Your details were submitted in this demo. No account was sent to a server.
						</p>
						<button className="signup-submit" onClick={() => setSubmitted(false)}>
							Back to sign up
						</button>
					</div>
				) : (
					<>
						<header className="signup-heading">
							<p className="signup-kicker">Create your workspace</p>
							<h1 id="signup-title">Sign up for API Tester</h1>
							<p className="signup-copy">
								Set up your account to organize and test your API requests.
							</p>
						</header>

						<form className="signup-form" onSubmit={handleSubmit}>
							<label className="signup-field" htmlFor="signup-name">
								<span>Full name</span>
								<input
									id="signup-name"
									name="name"
									type="text"
									autoComplete="name"
									placeholder="Your name"
									required
								/>
							</label>

							<label className="signup-field" htmlFor="signup-email">
								<span>Email address</span>
								<input
									id="signup-email"
									name="email"
									type="email"
									autoComplete="email"
									placeholder="you@example.com"
									required
								/>
							</label>

							<label className="signup-field" htmlFor="signup-password">
								<span>Password</span>
								<input
									id="signup-password"
									name="password"
									type="password"
									autoComplete="new-password"
									minLength={8}
									placeholder="At least 8 characters"
									value={password}
									onChange={(event) => setPassword(event.target.value)}
									required
								/>
							</label>

							<label className="signup-field" htmlFor="signup-confirm-password">
								<span>Confirm password</span>
								<input
									id="signup-confirm-password"
									name="confirmPassword"
									type="password"
									autoComplete="new-password"
									placeholder="Enter your password again"
									value={confirmPassword}
									onChange={(event) => setConfirmPassword(event.target.value)}
									aria-invalid={Boolean(error)}
									aria-describedby={error ? "signup-error" : undefined}
									required
								/>
							</label>

							{error && <p className="signup-error" id="signup-error" role="alert">{error}</p>}

							<label className="signup-terms">
								<input type="checkbox" name="terms" required />
								<span>I agree to the terms and privacy policy.</span>
							</label>

							<button className="signup-submit" type="submit">Create account</button>
						</form>

						<p className="signup-footer">
							Already have an account?{" "}
							<button className="signup-inline-link" type="button" onClick={onLogin}>
								Log in
							</button>
						</p>
					</>
				)}
			</section>
		</main>
	);
}
