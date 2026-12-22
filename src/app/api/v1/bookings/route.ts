import { route } from "@/server/api";
import { bookingInput, listOpenBookings, takeBooking } from "@/server/services/distribution";

export const GET = route({}, ({ context }) => listOpenBookings(context));
export const POST = route({ body: bookingInput }, ({ context, body }) => takeBooking(context, body));
