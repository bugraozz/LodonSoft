import type { SVGProps } from "react";

export interface Iphone16ProProps extends SVGProps<SVGSVGElement> {
  width?: number;
  height?: number;
  src?: string;
  slim?: boolean;
}

export function Iphone16Pro({
  width = 200,
  height = 400,
  src,
  slim = false,
  ...props
}: Iphone16ProProps) {
  if (slim) {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 200 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
      >
        {/* Outer slim titanium frame + subtle hardware buttons */}
        <path
          fill="#35383c"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M36 4.5H164C181.673 4.5 196 18.8269 196 36.5V89H196.7C197.1 89 197.4 89.3 197.4 89.7V131.3C197.4 131.7 197.1 132 196.7 132H196V363.5C196 381.173 181.673 395.5 164 395.5H36C18.3269 395.5 4 381.173 4 363.5V166H3.3C2.9 166 2.6 165.7 2.6 165.3V139.7C2.6 139.3 2.9 139 3.3 139H4V130H3.3C2.9 130 2.6 129.7 2.6 129.3V103.7C2.6 103.3 2.9 103 3.3 103H4V91H3.3C2.9 91 2.6 90.7 2.6 90.3V74.7C2.6 74.3 2.9 74 3.3 74H4V36.5C4 18.8269 18.3269 4.5 36 4.5ZM36 9.5C21.0883 9.5 9 21.5883 9 36.5V363.5C9 378.412 21.0883 390.5 36 390.5H164C178.912 390.5 191 378.412 191 363.5V36.5C191 21.5883 178.912 9.5 164 9.5H36Z"
        />
        {/* Inner thin black bezel */}
        <path
          fill="#050507"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M36 6.2H164C180.734 6.2 194.3 19.7658 194.3 36.5V363.5C194.3 380.234 180.734 393.8 164 393.8H36C19.2658 393.8 5.7 380.234 5.7 363.5V36.5C5.7 19.7658 19.2658 6.2 36 6.2ZM36 9.5C21.0883 9.5 9 21.5883 9 36.5V363.5C9 378.412 21.0883 390.5 36 390.5H164C178.912 390.5 191 378.412 191 363.5V36.5C191 21.5883 178.912 9.5 164 9.5H36Z"
        />

        <rect
          fill="currentColor"
          x="9"
          y="9.5"
          width="182"
          height="381"
          rx="27"
          ry="27"
        />
        {src && (
          <image
            href={src}
            x="9"
            y="9.5"
            width="182"
            height="381"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#roundedCornersSlim)"
          />
        )}

        {/* Slim Dynamic Island */}
        <rect x="76.5" y="15.5" width="47" height="12.5" rx="6.25" fill="#000000" />
        <circle cx="115.5" cy="21.75" r="2.7" fill="#0a1038" />

        <defs>
          <clipPath id="roundedCornersSlim">
            <rect
              fill="#ffffff"
              x="9"
              y="9.5"
              width="182"
              height="381"
              rx="27"
              ry="27"
            />
          </clipPath>
        </defs>
      </svg>
    );
  }

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fill="#303333"
        d="M196.11,128.09c0-.25-.2-.45-.45-.45-.11.04-.37.03-.69,0V36.69c0-17.84-14.46-32.31-32.31-32.31H37.48C19.63,4.39,5.17,18.85,5.17,36.69v48.99c-.3.02-.55.03-.66-.02-.25,0-.45.2-.45.45,0,0,0,17.29,0,17.29-.03.41.5.49,1.11.48v13.63c-.61,0-1.14.08-1.11.48,0,0,0,28.54,0,28.54-.03.42.5.49,1.11.48v7.95c-.61,0-1.14.08-1.11.48,0,0,0,28.54,0,28.54-.03.42.5.49,1.11.48v178.86c0,17.84,14.46,32.31,32.31,32.31h125.2c17.84,0,32.31-14.46,32.31-32.31v-188.87c.32-.02.58-.03.69.04,1.26.1.03-45.94.45-46.38ZM186.07,362.63c0,13.56-10.99,24.56-24.56,24.56H38.64c-13.56,0-24.56-10.99-24.56-24.56V37.37c0-13.56,10.99-24.56,24.56-24.56h122.87c13.56,0,24.56,10.99,24.56,24.56v325.26Z"
      />
      <path
        fill="#000000"
        d="M161.38,7.29H38.78c-16.54,0-29.95,13.41-29.95,29.95v325.52c0,16.54,13.41,29.95,29.95,29.95h122.6c16.54,0,29.95-13.41,29.95-29.95V37.24c0-16.54-13.41-29.95-29.95-29.95ZM186.07,362.57c0,13.6-11.02,24.62-24.62,24.62H38.7c-13.6,0-24.62-11.02-24.62-24.62V37.43c0-13.6,11.02-24.62,24.62-24.62h122.75c13.6,0,24.62,11.02,24.62,24.62v325.14Z"
      />

      <rect
        fill="currentColor"
        x="14.08"
        y="12.81"
        width="171.98"
        height="374.37"
        rx="24.62"
        ry="24.62"
      />
      {src && (
        <image
          href={src}
          x="14.08"
          y="12.81"
          width="171.98"
          height="374.37"
          rx="24.62"
          ry="24.62"
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#roundedCorners)"
        />
      )}
      <path
        fill="#000000"
        d="M119.61,33.86h-38.93c-10.48-.18-10.5-15.78,0-15.96,0,0,38.93,0,38.93,0,4.41,0,7.98,3.57,7.98,7.98,0,4.41-3.57,7.98-7.98,7.98Z"
      />
      <path
        fill="#080d4c"
        d="M118.78,29.21c-4.32.06-4.32-6.73,0-6.66,4.32-.06,4.32,6.73,0,6.66Z"
      />

      <defs>
        <clipPath id="roundedCorners">
          <rect
            fill="#ffffff"
            x="14.08"
            y="12.81"
            width="171.98"
            height="374.37"
            rx="24.62"
            ry="24.62"
          />
        </clipPath>
      </defs>
    </svg>
  );
}

export default Iphone16Pro;
