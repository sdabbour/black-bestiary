// The register of every beast. Each family file adds its own.
#pragma once
#include "kit.h"
typedef std::function<void(Beast &)> Make;
inline std::map<string, Make> &zoo() { static std::map<string, Make> z; return z; }
struct Add { Add(const char *n, Make m) { string s = n; for (char &c : s) if (c == '_') c = '-'; zoo()[s] = m; } };
#define BEAST(n) static void n(Beast &b); static Add add_##n(#n, n); static void n(Beast &b)
