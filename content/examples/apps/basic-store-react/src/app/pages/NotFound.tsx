import { Link } from 'react-router';

export const NotFoundPage = () => (
  <>
    <title>Not found</title>
    <h1>There is no page here</h1>
    <p>
      The address may have a slip in it. <Link to="/">Go to the shop</Link>
    </p>
  </>
);
