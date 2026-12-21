# Shiv Shankar Gupta AI — Server

Ye chhota server sirf ek kaam karta hai: GitHub se baat karna.

## Kaise chalta hai

- `POST /gh` — body me `token` (GitHub ki chabi), `task`, aur chaho to `key`
- `task` ke vikalp: `repos`, `user`, `issues`, `create_repo`
- Jawab JSON me aata hai

## Udaharan

```
POST /gh
{"token":"gho_xxx","task":"repos"}
```

## Naam

- Company: Shiv Shankar Gupta AI
- Assistant: Khushi
- Malik: Shiv Shankar Gupta
- Server ka naam: shiv-ai

## Port

`PORT` environment variable se aata hai. Na ho to 3000.

## Chabi

Server chabi kabhi jama nahi karta. Har anurodh ke saath milti hai, kaam hota hai, bhool jaata hai.
