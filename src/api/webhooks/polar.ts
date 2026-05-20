typescript
import express from 'express';
import { Webhook } from 'svix';
import { type IncomingHttpHeaders } from 'http';

// Define a base interface for Polar webhook events to provide basic type safety.
// For full type safety, you would typically generate or define more specific interfaces
// for each event type based on Polar.sh's API documentation.
interface PolarWebhookEvent {
    type: string;
    data: Record<string, any>; // Using Record<string, any> as a placeholder.
}

// Ensure POLAR_WEBHOOK_SECRET is set in the environment variables.
// In a production environment, it's critical to ensure this secret is loaded securely
// and is not directly committed to version control.
const POLAR_WEBHOOK_SECRET = process.env.POLAR_WEBHOOK_SECRET;

if (!POLAR_WEBHOOK_SECRET) {
    // Throwing an error here prevents the application from starting without essential secrets,
    // which is a robust approach for critical configurations.
    throw new Error('POLAR_WEBHOOK_SECRET is not defined. Please set this environment variable.');
}

const router = express.Router();

/**
 * Webhook handler for Polar.sh events.
 * This endpoint receives notifications about subscription lifecycle changes, pledges, etc.
 *
 * It's crucial to use `express.raw()` middleware to get the raw request body (Buffer),
 * as the Svix library requires it for signature verification. This middleware must be
 * applied specifically to this route and placed before any other body-parsing middleware
 * (like `express.json()`) that might consume or alter the raw body.
 */
router.post('/', express.raw({ type: 'application/json' }), async (req, res) => {
    const payload = req.body; // `req.body` is a Buffer when `express.raw()` is used.
    const headers = req.headers as IncomingHttpHeaders; // Type assertion for proper header access.

    // Extract Svix-specific headers for signature verification.
    // Polar.sh webhooks, being Svix-compatible, send these headers.
    // NOTE: The 'webhook-signature' header mentioned in the core lessons is a general standard.
    // For Svix-powered webhooks (used by Polar.sh), the headers are specifically 'svix-id',
    // 'svix-timestamp', and 'svix-signature'. The Svix library correctly uses these.
    const svix_id = headers['svix-id'] as string | undefined;
    const svix_timestamp = headers['svix-timestamp'] as string | undefined;
    const svix_signature = headers['svix-signature'] as string | undefined;

    // Validate presence of required Svix headers.
    if (!svix_id || !svix_timestamp || !svix_signature) {
        // Log this event internally for monitoring potential malicious or misconfigured requests.
        // Avoid exposing sensitive details in the client response.
        return res.status(400).send('Missing required Svix webhook headers.');
    }

    let event: PolarWebhookEvent;
    try {
        const wh = new Webhook(POLAR_WEBHOOK_SECRET);
        // Verify the webhook signature. This ensures the request originates from Polar.sh
        // and hasn't been tampered with.
        event = wh.verify(payload, {
            'svix-id': svix_id,
            'svix-timestamp': svix_timestamp,
            'svix-signature': svix_signature,
        }) as PolarWebhookEvent;
    } catch (err: any) {
        // Log the verification failure internally for security monitoring and debugging.
        // For security reasons, avoid sending detailed error messages to the client.
        return res.status(400).send('Webhook signature verification failed.');
    }

    const { type, data } = event;

    try {
        // IMPORTANT: Webhooks can be retried. Implement idempotency to ensure
        // that processing an event multiple times does not lead to inconsistent state.
        // A common approach is to store the svix_id (or a unique event ID from data)
        // and check if it has already been processed before executing business logic.

        // If business logic is complex or time-consuming, consider offloading
        // event processing to a message queue (e.g., Kafka, SQS) to prevent
        // webhook timeouts and ensure prompt acknowledgment to Polar.sh.

        // Handle different webhook event types from Polar.sh.
        // This switch statement should contain your application's specific business logic.
        switch (type) {
            case 'subscription.created':
                // Logic for when a new subscription is created.
                // Example: Create a new user record, provision access to premium features, send a welcome email.
                // await subscriptionService.handleSubscriptionCreated(data);
                break;
            case 'subscription.updated':
                // Logic for when an existing subscription is updated (e.g., plan change, payment status, renewal).
                // Example: Adjust user's feature limits, update subscription end date, handle payment failures.
                // await subscriptionService.handleSubscriptionUpdated(data);
                break;
            case 'subscription.cancelled':
                // Logic for when a subscription is cancelled.
                // Example: Downgrade user to a free plan, restrict access to premium features, mark subscription as inactive.
                // await subscriptionService.handleSubscriptionCancelled(data);
                break;
            // Add cases for other Polar webhook events if they are relevant to your application's billing logic.
            // For instance: 'issue.pledged', 'pledge.created', 'pledge.updated', etc.
            default:
                // For unhandled event types, log them internally for future consideration or debugging.
                // This helps ensure all relevant events are eventually covered.
                break;
        }

        // Acknowledge successful processing of the webhook event.
        // This tells Polar.sh that the event was received and handled.
        res.status(200).json({ success: true, message: `Event ${type} processed successfully.` });
    } catch (error) {
        // Log any errors that occur during the processing of a specific event type.
        // This is crucial for debugging and operational monitoring.
        // Returning a 500 status code indicates a server-side error,
        // which might prompt Polar.sh to retry the webhook event.
        res.status(500).json({ success: false, message: 'Internal Server Error during event processing.' });
    }
});

export default router;