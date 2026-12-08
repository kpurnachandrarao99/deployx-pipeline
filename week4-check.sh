
#!/bin/bash

echo "======================================"
echo " DEPLOYX WEEK 4 TASK VERIFICATION"
echo "======================================"

check_file() {
    if [ -f "$1" ]; then
        echo "[DONE] $1"
    else
        echo "[PENDING] $1"
    fi
}

echo ""
echo "1. PROJECT FILES"

check_file "kind-config.yaml"
check_file "k8s/namespace.yaml"
check_file "k8s/configmap.yaml"
check_file "k8s/postgres.yaml"
check_file "k8s/api.yaml"
check_file "k8s/examples/secret.example.yaml"
check_file "README.md"

echo ""
echo "2. APPLICATION CODE"

if grep -q "/version" app/server.js; then
    echo "[DONE] Version endpoint"
else
    echo "[PENDING] Version endpoint"
fi

if grep -q "GET /version" app/tests/api.test.js; then
    echo "[DONE] Version endpoint test"
else
    echo "[PENDING] Version endpoint test"
fi

echo ""
echo "3. JEST TESTS"

if (cd app && npm test -- --runInBand); then
    echo "[DONE] Application tests passed"
else
    echo "[PENDING] Application tests failed"
fi

echo ""
echo "4. KUBERNETES CLUSTER"

if command -v kind >/dev/null 2>&1; then
    if kind get clusters | grep -qx deployx; then
        echo "[DONE] DeployX cluster exists"
    else
        echo "[PENDING] DeployX cluster"
    fi
else
    echo "[PENDING] kind not installed"
fi

if kubectl get namespace deployx >/dev/null 2>&1; then
    echo "[DONE] deployx namespace"
    kubectl get pods -n deployx
else
    echo "[PENDING] deployx namespace"
fi

echo ""
echo "5. APPLICATION ENDPOINTS"

for endpoint in health version notes; do
    if curl -fsS "http://localhost:8080/$endpoint" >/dev/null; then
        echo "[DONE] /$endpoint"
    else
        echo "[PENDING] /$endpoint"
    fi
done

echo ""
echo "6. GITHUB RELEASE"

if git tag --list | grep -qx week-4; then
    echo "[DONE] week-4 Git tag"
else
    echo "[PENDING] week-4 Git tag"
fi

if git ls-remote --tags origin | grep -q 'refs/tags/week-4$'; then
    echo "[DONE] week-4 tag pushed to GitHub"
else
    echo "[PENDING] week-4 tag on GitHub"
fi

echo ""
echo "7. GIT STATUS"

git status --short

echo ""
echo "======================================"
echo " VERIFICATION FINISHED"
echo "======================================"
